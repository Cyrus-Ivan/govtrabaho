import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';
import { VERSION_INFO } from '@/forms/versions';
import { paperDimensionsMm, PAPER_PRESETS } from '@/model/paper';
import { useSession } from '@/stores/session';

/**
 * Placeholder for the live form preview (plan FR-4.2, built in Phase 4).
 * It already reflects the selected version and paper size, so the page proportions are right.
 */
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
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <h2 className="font-semibold">{t('wizard.previewTitle')}</h2>
        <span className="text-support text-xs">{paperLabel}</span>
      </div>
      <div
        className="border-line dark:bg-kapwa-gray-100 mx-auto grid w-full max-w-md place-items-center rounded-md border bg-white p-6 text-center shadow-md"
        style={{ aspectRatio: `${widthMm} / ${heightMm}` }}
        data-testid="preview-page"
      >
        <div className="text-kapwa-gray-700 grid justify-items-center gap-2">
          <FileText className="size-10" aria-hidden />
          <p className="text-kapwa-gray-800 text-sm font-semibold">
            {VERSION_INFO[meta.pdsVersion].title}
          </p>
          <p className="text-xs">{t('wizard.previewPlaceholder')}</p>
        </div>
      </div>
    </div>
  );
}
