import template2017 from '../../../templates/pds-2017.xlsx?url';
import template2025 from '../../../templates/pds-2025.xlsx?url';
import template2026 from '../../../templates/pds-2026.xlsx?url';
import type { Layout } from '@/forms/layouts/types';
import type { RenderModel } from '@/forms/render/model';
import type { PdsVersionId } from '@/forms/versions';
import type { Profile } from '@/model/profile';
import { downloadFile } from '@/session/fileSystem';
import { loadImages } from '../images';
import { exportFileName } from '../fileName';
import { writeXlsx } from './writeXlsx';

const TEMPLATES: Record<PdsVersionId, string> = {
  'pds-2026': template2026,
  'pds-2025': template2025,
  'pds-2017': template2017,
};

/** Browser side of the Excel export. Loaded only when the user exports. */
export async function exportXlsx(options: {
  profile: Profile;
  layout: Layout;
  model: RenderModel;
  assetUrls: Record<string, string>;
}): Promise<void> {
  const { profile, layout, model, assetUrls } = options;
  const version = profile.meta.pdsVersion;
  const res = await fetch(TEMPLATES[version]);
  if (!res.ok) throw new Error('Could not load the official workbook');
  const { citizenship } = profile.personal;
  const xlsx = await writeXlsx({
    template: new Uint8Array(await res.arrayBuffer()),
    version,
    layout,
    model,
    paper: profile.meta.paper,
    images: await loadImages(
      model.pages.flatMap((p) => p.images.map((i) => i.assetId)),
      assetUrls,
    ),
    country: citizenship.type === 'dual' ? citizenship.country : undefined,
  });
  downloadFile(
    new File([xlsx as BlobPart], exportFileName(profile, 'pds', 'xlsx'), {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  );
}
