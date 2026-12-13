import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { buttonClasses } from '@/components/ui/buttonStyles';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <main className="container-page grid flex-1 place-items-center py-20 text-center">
      <div className="grid justify-items-center gap-3">
        <p className="text-brand-text text-5xl font-bold">404</p>
        <h1 className="text-2xl font-bold">{t('notFound.title')}</h1>
        <p className="text-support">{t('notFound.body')}</p>
        <Link to="/" className={buttonClasses('primary', 'md', 'mt-2')}>
          {t('notFound.home')}
        </Link>
      </div>
    </main>
  );
}
