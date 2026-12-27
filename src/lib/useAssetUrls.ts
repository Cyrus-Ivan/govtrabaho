import { useEffect, useState } from 'react';

/** Storage (Dexie) is loaded on demand, like the session store does. */
const repo = () => import('@/lib/profiles');

/**
 * Object URLs for a profile's image assets, keyed by asset id. Assets never change in place (a new
 * photo gets a new id), so URLs are made once per id and revoked when no longer needed.
 */
export function useAssetUrls(
  profileId: string | undefined,
  assetIds: ReadonlyArray<string | null | undefined>,
): Record<string, string> {
  const ids = [...new Set(assetIds.filter((id): id is string => !!id))].sort();
  const key = profileId ? `${profileId}|${ids.join('|')}` : '';
  const [state, setState] = useState<{ key: string; urls: Record<string, string> }>({
    key: '',
    urls: {},
  });

  useEffect(() => {
    if (!profileId || ids.length === 0) return;
    let live = true;
    const made: string[] = [];
    void (async () => {
      const { getAsset } = await repo();
      const urls: Record<string, string> = {};
      for (const id of ids) {
        const blob = await getAsset(profileId, id);
        if (!live) return;
        if (blob) {
          urls[id] = URL.createObjectURL(blob);
          made.push(urls[id]);
        }
      }
      if (live) setState({ key, urls });
    })();
    return () => {
      live = false;
      for (const url of made) URL.revokeObjectURL(url);
    };
    // `key` captures profileId and ids.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state.key === key ? state.urls : {};
}

/** One asset's object URL, or null while loading or when there is none. */
export function useAssetUrl(
  profileId: string | undefined,
  assetId: string | null | undefined,
): string | null {
  const urls = useAssetUrls(profileId, [assetId]);
  return (assetId && urls[assetId]) || null;
}
