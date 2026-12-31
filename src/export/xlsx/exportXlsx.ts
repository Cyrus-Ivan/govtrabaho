import template2017 from '../../../templates/pds-2017.xlsx?url';
import template2025 from '../../../templates/pds-2025.xlsx?url';
import template2026 from '../../../templates/pds-2026.xlsx?url';
import type { Layout } from '@/forms/layouts/types';
import type { RenderModel } from '@/forms/render/model';
import { VERSION_INFO, type PdsVersionId } from '@/forms/versions';
import { applicantName } from '@/forms/wes';
import { formatDate } from '@/lib/dates';
import { upperCaseAnswer } from '@/lib/upperCase';
import type { Profile } from '@/model/profile';
import { deliverFile } from '@/session/deliver';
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
  const country = citizenship.type === 'dual' ? citizenship.country : undefined;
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
    applicant: applicantName(profile),
    date: formatDate(profile.declaration.dateAccomplished, VERSION_INFO[version].dateFormat),
    country: country && profile.meta.uppercase ? upperCaseAnswer(country) : country,
  });
  await deliverFile(
    new File([xlsx as BlobPart], exportFileName(profile, 'pds', 'xlsx'), {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  );
}
