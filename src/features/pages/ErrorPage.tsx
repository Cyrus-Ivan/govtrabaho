import { useTranslation } from 'react-i18next';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { ReportProblem } from './ReportProblem';

/** Shown instead of a page that failed, e.g. one whose files could not be downloaded. */
export function ErrorPage() {
  const { t } = useTranslation();
  return (
    <main className="container-page grid flex-1 place-items-center py-20 text-center">
      <div role="alert" className="grid max-w-md justify-items-center gap-3">
        <h1 className="text-2xl font-bold">{t('crash.title')}</h1>
        <p className="text-support">{t('crash.body')}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => globalThis.location.reload()}
            leftIcon={<RefreshCw className="size-4" aria-hidden />}
          >
            {t('crash.reload')}
          </Button>
          {/* A plain link: it starts the app afresh. */}
          <a href="/pds" className={buttonClasses('outline', 'md')}>
            {t('doc.allDocuments')}
          </a>
        </div>
        <ReportProblem />
      </div>
    </main>
  );
}
