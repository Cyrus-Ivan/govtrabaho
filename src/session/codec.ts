import { PROFILE_SCHEMA_VERSION } from '@/model/constants';
import { profileSchema, type Profile } from '@/model/schema';
import { LINKS } from '@/lib/links';
import { sha256Checksum } from './checksum';
import { base64ToBytes, decryptText, encryptText } from './crypto';
import { imageSize } from './imageSize';
import {
  FILE_MIME,
  FORMAT_ID,
  FORMAT_VERSION,
  KIND_PDS,
  MAX_ASSET_BYTES,
  MAX_ASSET_PIXELS,
  MAX_FILE_BYTES,
  PBKDF2_ITERATIONS,
  encryptedFileSchema,
  headerSchema,
  plainFileSchema,
  type EncryptedFile,
  type FileAsset,
  type PlainFile,
} from './format';
import { migrateProfile } from './migrations';

export type FileErrorCode =
  | 'too-large'
  | 'not-govtrabaho'
  | 'corrupt'
  | 'newer-version'
  | 'wrong-passphrase'
  | 'cancelled'
  | 'invalid'
  | 'unsavable';

/** A file could not be opened. `code` drives the plain-language message shown to the user. */
export class FileError extends Error {
  readonly code: FileErrorCode;
  constructor(code: FileErrorCode, detail?: string) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = 'FileError';
    this.code = code;
  }
}

export interface DecodedFile {
  profile: Profile;
  assets: Record<string, FileAsset>;
  encrypted: boolean;
  savedAt: string;
}

export interface EncodeOptions {
  passphrase?: string;
  /** PBKDF2 iterations; lower only in tests. */
  iterations?: number;
  now?: Date;
}

/**
 * Build a `.govtrabaho` file. Encrypts the whole plain file when a passphrase is given.
 * Throws FileError('unsavable') if the profile would not pass validation when opened again,
 * so a backup that cannot be reopened is never written.
 */
export async function encodeFile(
  profile: Profile,
  assets: Record<string, FileAsset> = {},
  options: EncodeOptions = {},
): Promise<Blob> {
  const check = profileSchema.safeParse(profile);
  if (!check.success) throw new FileError('unsavable', check.error.issues[0]?.message);
  const plain: PlainFile = {
    format: FORMAT_ID,
    formatVersion: FORMAT_VERSION,
    kind: KIND_PDS,
    schemaVersion: PROFILE_SCHEMA_VERSION,
    app: { version: __APP_VERSION__, url: LINKS.app },
    savedAt: (options.now ?? new Date()).toISOString(),
    profile,
    assets,
    checksum: await sha256Checksum({ profile, assets }),
  };
  let output: object = plain;
  if (options.passphrase) {
    const enc = await encryptText(
      JSON.stringify(plain),
      options.passphrase,
      options.iterations ?? PBKDF2_ITERATIONS,
    );
    const envelope: EncryptedFile = {
      format: FORMAT_ID,
      formatVersion: FORMAT_VERSION,
      encrypted: true,
      kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: enc.iterations, salt: enc.salt },
      cipher: { name: 'AES-GCM', iv: enc.iv },
      payload: enc.payload,
    };
    output = envelope;
  }
  return new Blob([JSON.stringify(output, null, 2)], { type: FILE_MIME });
}

/**
 * Asks for the passphrase of an encrypted file. `attempt` starts at 0 and increases after each
 * wrong passphrase. Return null to cancel.
 */
export type PassphrasePrompt = (attempt: number) => Promise<string | null>;

/** Read and fully validate a `.govtrabaho` file. Nothing in the file is ever executed. */
export async function decodeFile(
  file: Blob,
  askPassphrase: PassphrasePrompt,
): Promise<DecodedFile> {
  if (file.size > MAX_FILE_BYTES) throw new FileError('too-large');

  const json = parseJson(await file.text());
  const header = headerSchema.safeParse(json);
  if (!header.success) throw new FileError('not-govtrabaho');
  if (header.data.formatVersion > FORMAT_VERSION) throw new FileError('newer-version');

  let plainJson: unknown = json;
  let encrypted = false;
  if ((json as { encrypted?: unknown }).encrypted === true) {
    encrypted = true;
    const env = encryptedFileSchema.safeParse(json);
    if (!env.success) throw new FileError('corrupt', 'encrypted envelope');
    const data = {
      salt: env.data.kdf.salt,
      iv: env.data.cipher.iv,
      payload: env.data.payload,
      iterations: env.data.kdf.iterations,
    };
    for (let attempt = 0; ; attempt++) {
      const passphrase = await askPassphrase(attempt);
      if (passphrase === null) throw new FileError('cancelled');
      const text = await decryptText(data, passphrase);
      if (text !== null) {
        plainJson = parseJson(text, 'corrupt');
        break;
      }
    }
  }

  const plain = plainFileSchema.safeParse(plainJson);
  if (!plain.success) throw new FileError('invalid', plain.error.issues[0]?.message);
  const { schemaVersion, profile: rawProfile, assets, checksum, savedAt } = plain.data;
  // A document of a tool this version does not have.
  if (plain.data.kind !== KIND_PDS) throw new FileError('newer-version');
  if (schemaVersion > PROFILE_SCHEMA_VERSION) throw new FileError('newer-version');

  if ((await sha256Checksum({ profile: rawProfile, assets })) !== checksum) {
    throw new FileError('corrupt', 'checksum mismatch');
  }

  for (const asset of Object.values(assets)) {
    if (estimateBase64Bytes(asset.data) > MAX_ASSET_BYTES)
      throw new FileError('too-large', 'asset');
    const size = imageSize(base64ToBytes(asset.data.slice(asset.data.indexOf(',') + 1)));
    if (size && size.width * size.height > MAX_ASSET_PIXELS)
      throw new FileError('invalid', 'asset dimensions');
  }

  let migrated: unknown;
  try {
    migrated = migrateProfile(rawProfile, schemaVersion);
  } catch {
    throw new FileError('invalid', 'migration');
  }
  const profile = profileSchema.safeParse(migrated);
  if (!profile.success) throw new FileError('invalid', profile.error.issues[0]?.message);

  return { profile: profile.data, assets, encrypted, savedAt };
}

function parseJson(text: string, onError: FileErrorCode = 'not-govtrabaho'): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new FileError(onError);
  }
}

function estimateBase64Bytes(dataUrl: string): number {
  const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  return Math.floor((b64.length * 3) / 4);
}
