import { z } from 'zod';

/**
 * The `.govtrabaho` working file (plan §5.5). Plain UTF-8 JSON so it is transparent and inspectable.
 * Envelope schemas validate structure only; the profile itself is validated after migration.
 */

export const FILE_EXTENSION = '.govtrabaho';
export const FILE_MIME = 'application/vnd.govtrabaho+json';
export const FORMAT_ID = 'govtrabaho';
export const FORMAT_VERSION = 1;
export const KIND_PDS = 'pds';

export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_ASSET_BYTES = 5 * 1024 * 1024;
export const MAX_ASSETS = 20;
export const ASSET_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AssetType = (typeof ASSET_TYPES)[number];

/** Larger pictures are refused: the app itself stores a photo of about 0.5 megapixel. */
export const MAX_ASSET_PIXELS = 25_000_000;

export const PBKDF2_ITERATIONS = 600_000;
/** Room for a future increase, but not enough for a crafted file to keep the device busy. */
export const MAX_PBKDF2_ITERATIONS = 2_000_000;

const base64 = z.string().regex(/^[A-Za-z0-9+/]*={0,2}$/);
/** Upper bound for a data URL holding MAX_ASSET_BYTES of base64. */
const MAX_DATA_URL_LENGTH = Math.ceil((MAX_ASSET_BYTES * 4) / 3) + 64;

export const assetSchema = z
  .object({
    type: z.enum(ASSET_TYPES),
    data: z.string().max(MAX_DATA_URL_LENGTH),
  })
  .refine(
    (a) =>
      a.data.startsWith(`data:${a.type};base64,`) &&
      /^[A-Za-z0-9+/]*={0,2}$/.test(a.data.slice(`data:${a.type};base64,`.length)),
    { message: 'Asset must be a base64 data URL matching its image type' },
  );
export type FileAsset = z.infer<typeof assetSchema>;

/** Minimal header check, shared by both variants. */
export const headerSchema = z.object({
  format: z.literal(FORMAT_ID),
  formatVersion: z.number().int().positive(),
});

export const plainFileSchema = z.object({
  format: z.literal(FORMAT_ID),
  formatVersion: z.literal(FORMAT_VERSION),
  encrypted: z.literal(false).optional(),
  /** The tool the document belongs to. Files from before this field are PDS documents. */
  kind: z.string().max(40).default(KIND_PDS),
  schemaVersion: z.number().int().positive(),
  app: z.object({ version: z.string().max(40), url: z.string().max(200) }),
  savedAt: z.iso.datetime(),
  profile: z.unknown(),
  assets: z
    .record(z.string().min(1).max(64), assetSchema)
    .refine((r) => Object.keys(r).length <= MAX_ASSETS, { message: 'Too many assets' }),
  checksum: z.string().regex(/^sha256-[A-Za-z0-9+/]+={0,2}$/),
});
export type PlainFile = z.infer<typeof plainFileSchema>;

export const encryptedFileSchema = z.object({
  format: z.literal(FORMAT_ID),
  formatVersion: z.literal(FORMAT_VERSION),
  encrypted: z.literal(true),
  kdf: z.object({
    name: z.literal('PBKDF2'),
    hash: z.literal('SHA-256'),
    iterations: z.number().int().min(1).max(MAX_PBKDF2_ITERATIONS),
    salt: base64.min(16),
  }),
  cipher: z.object({ name: z.literal('AES-GCM'), iv: base64.min(12) }),
  payload: base64,
});
export type EncryptedFile = z.infer<typeof encryptedFileSchema>;
