import { useEffect, useMemo, useState } from 'react';
import { loadLayout, type Layout } from '@/forms/layouts';
import { expandLayout } from '@/forms/render/continuation';
import { toRenderModel, type RenderModel } from '@/forms/render/model';
import { buildWes } from '@/forms/render/wes';
import { useAssetUrls } from '@/lib/useAssetUrls';
import type { PreviewDoc } from '@/stores/previewUi';
import { useSession } from '@/stores/session';

export interface FormDocument {
  layout: Layout;
  model: RenderModel;
}

/**
 * Everything needed to draw the active document on the official forms: the PDS (the compiled layout
 * of its version plus any continuation sheets, with the answers placed on the pages), the Work
 * Experience Sheet, and object URLs for the photo and e-signature. Shared by the preview, printing
 * and the exports. `layout` and `model` are those of the form being shown.
 */
export function usePreviewData(doc: PreviewDoc = 'pds') {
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

  const official = loaded && loaded.version === version ? loaded.layout : null;
  const pds = useMemo<FormDocument | null>(() => {
    if (!profile || !official) return null;
    const layout = expandLayout(profile, official);
    return { layout, model: toRenderModel(profile, layout) };
  }, [profile, official]);
  const wes = useMemo<FormDocument | null>(() => (profile ? buildWes(profile) : null), [profile]);
  const assetUrls = useAssetUrls(profile?.id, [
    profile?.declaration.photoAssetId,
    profile?.declaration.signatureAssetId,
  ]);

  const shown = doc === 'wes' ? wes : pds;
  return {
    profile,
    pds,
    wes,
    layout: shown?.layout ?? null,
    model: shown?.model ?? null,
    assetUrls,
    failed,
  };
}
