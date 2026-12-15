import { useEffect, useMemo, useState } from 'react';
import { loadLayout, type Layout } from '@/forms/layouts';
import { toRenderModel } from '@/forms/render/model';
import { useAssetUrls } from '@/lib/useAssetUrls';
import { useSession } from '@/stores/session';

/**
 * Everything needed to draw the active document on the official form: the compiled layout of its
 * version, the render model (answers placed on the pages) and object URLs for its photo and
 * e-signature. Shared by the preview, printing and the PDF export.
 */
export function usePreviewData() {
  const profile = useSession((s) => s.profile);
  const version = profile?.meta.pdsVersion;
  const [loaded, setLoaded] = useState<{ version: string; layout: Layout } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!version) return;
    let live = true;
    loadLayout(version).then(
      (layout) => {
        if (!live) return;
        setLoaded({ version, layout });
        setFailed(false);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [version]);

  const layout = loaded && loaded.version === version ? loaded.layout : null;
  const model = useMemo(
    () => (profile && layout ? toRenderModel(profile, layout) : null),
    [profile, layout],
  );
  const assetUrls = useAssetUrls(profile?.id, [
    profile?.declaration.photoAssetId,
    profile?.declaration.signatureAssetId,
  ]);

  return { profile, layout, model, assetUrls, failed };
}
