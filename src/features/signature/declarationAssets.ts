import { useSession } from '@/stores/session';

/** The two item-42 images and the prefix of their asset ids. */
export const DECLARATION_ASSETS = {
  photo: { field: 'photoAssetId', prefix: 'photo' },
  signature: { field: 'signatureAssetId', prefix: 'sig' },
} as const;

export type DeclarationAsset = keyof typeof DECLARATION_ASSETS;

const repo = () => import('@/lib/profiles');

export function newAssetId(kind: DeclarationAsset): string {
  return `${DECLARATION_ASSETS[kind].prefix}-${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

/**
 * Store a new photo or signature and point the profile at it. The blob is written first and the
 * old one deleted last, so the profile never refers to a missing image.
 */
export async function setDeclarationAsset(kind: DeclarationAsset, blob: Blob): Promise<void> {
  const session = useSession.getState();
  const profile = session.profile;
  if (!profile) return;
  const { field } = DECLARATION_ASSETS[kind];
  const old = profile.declaration[field];
  const id = newAssetId(kind);
  const { putAsset, deleteAsset } = await repo();
  await putAsset(profile.id, id, blob);
  if (useSession.getState().profile?.id !== profile.id) {
    // The user switched profiles meanwhile; don't attach the image to another PDS.
    await deleteAsset(profile.id, id);
    return;
  }
  useSession.getState().update((p) => void (p.declaration[field] = id));
  await useSession.getState().flush();
  if (old && old !== id) await deleteAsset(profile.id, old);
}

/** Remove the photo or signature from the profile and delete the stored image. */
export async function removeDeclarationAsset(kind: DeclarationAsset): Promise<void> {
  const profile = useSession.getState().profile;
  if (!profile) return;
  const { field } = DECLARATION_ASSETS[kind];
  const old = profile.declaration[field];
  if (!old) return;
  useSession.getState().update((p) => void (p.declaration[field] = null));
  await useSession.getState().flush();
  const { deleteAsset } = await repo();
  await deleteAsset(profile.id, old);
}
