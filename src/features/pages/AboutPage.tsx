import { useTranslation } from 'react-i18next';
import { LINKS } from '@/lib/links';

export function AboutPage() {
  const { t } = useTranslation();
  return (
    <main className="container-page max-w-3xl py-10 sm:py-14">
      <h1 className="mb-4 text-3xl font-bold">{t('about.title')}</h1>
      <p className="text-support mb-4 text-lg">{t('about.body')}</p>
      <p>
        <a
          href={LINKS.repo}
          className="text-link underline-offset-4 hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('about.contribute')}
        </a>
      </p>
    </main>
  );
}
