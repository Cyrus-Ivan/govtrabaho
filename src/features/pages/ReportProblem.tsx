import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { reportDetails, reportUrl } from '@/lib/report';

/** "Report a problem": shows exactly what would be sent, then opens it as a GitHub issue. */
export function ReportProblem() {
  const { t } = useTranslation();
  const [details, setDetails] = useState('');
  return (
    <details
      onToggle={(e) => e.currentTarget.open && setDetails(reportDetails())}
      className="border-line bg-surface w-full rounded-xl border text-left"
    >
      <summary className="hover:bg-hover min-h-11 cursor-pointer content-center rounded-xl px-4 font-semibold">
        {t('report.title')}
      </summary>
      <div className="grid grid-cols-1 gap-3 px-4 pt-1 pb-4">
        <p className="text-support text-sm">{t('report.lead')}</p>
        <pre className="bg-hover rounded-lg p-3 text-xs wrap-anywhere whitespace-pre-wrap">
          {details}
        </pre>
        <a
          href={reportUrl(details)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses('outline', 'md', 'justify-self-start')}
        >
          {t('report.open')}
          <ExternalLink className="size-4 shrink-0" aria-hidden />
        </a>
      </div>
    </details>
  );
}
