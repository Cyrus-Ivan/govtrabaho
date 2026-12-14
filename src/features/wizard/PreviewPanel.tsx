import { useTranslation } from 'react-i18next';
import { PAPER_PRESETS, paperDimensionsMm } from '@/model/paper';
import { useSession } from '@/stores/session';
import { FormPreview } from '@/features/preview/FormPreview';
import { VersionMenu } from './VersionMenu';

/** Live preview of the official form (plan FR-4.2), with the paper size it is placed on. */
export function PreviewPanel() {
  const { t } = useTranslation();
  const meta = useSession((s) => s.profile?.meta);
  if (!meta) return null;
  const { widthMm, heightMm } = paperDimensionsMm(meta.paper.size);
  const paperLabel =
    meta.paper.size.preset === 'custom'
      ? `${widthMm} × ${heightMm} mm`
      : PAPER_PRESETS[meta.paper.size.preset].label;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-1 text-sm">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2 className="font-semibold">{t('wizard.previewTitle')}</h2>
          <span className="text-support truncate text-xs">{paperLabel}</span>
        </div>
        <VersionMenu />
      </div>
      <FormPreview />
    </div>
  );
}
