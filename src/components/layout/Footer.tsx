import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { LINKS } from '@/lib/links';

export function Footer() {
  const { t } = useTranslation();
  const link = 'text-link inline-flex min-h-11 items-center underline-offset-4 hover:underline';
  return (
    <footer className="border-line bg-surface mt-auto border-t">
      <div className="container-page text-support grid gap-4 py-8 text-sm">
        <p className="max-w-3xl">{t('footer.disclaimer')}</p>
        <ul className="flex flex-wrap gap-x-6">
          <li>
            <Link to="/privacy" className={link}>
              {t('nav.privacy')}
            </Link>
          </li>
          <li>
            <Link to="/about" className={link}>
              {t('nav.about')}
            </Link>
          </li>
          <li>
            <a href={LINKS.cscForms} className={link} target="_blank" rel="noopener noreferrer">
              {t('footer.official')}
            </a>
          </li>
          <li>
            <a href={LINKS.repo} className={link} target="_blank" rel="noopener noreferrer">
              {t('footer.source')}
            </a>
          </li>
          <li>
            <a href="/licenses.txt" className={link} target="_blank" rel="noopener">
              {t('footer.thirdParty')}
            </a>
          </li>
        </ul>
        <p>
          © {new Date().getFullYear()} GovTrabaho · {t('footer.license')} ·{' '}
          <a href={LINKS.kapwa} className={link} target="_blank" rel="noopener noreferrer">
            {t('footer.design')}
          </a>
        </p>
      </div>
    </footer>
  );
}
