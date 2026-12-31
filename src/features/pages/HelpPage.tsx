import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { BackHome } from './BackHome';
import { FaqItem, faqList } from './FaqItem';
import { ReportProblem } from './ReportProblem';

const GROUPS = [
  { id: 'start', faqs: ['whatPds', 'account', 'free', 'phone', 'version'] },
  {
    id: 'filling',
    faqs: ['order', 'na', 'switchVersion', 'wes', 'overflow', 'letterCase', 'formats', 'photo'],
  },
  {
    id: 'saving',
    faqs: ['saving', 'device', 'saveAs', 'conflict', 'multiple', 'remove', 'clear', 'passphrase'],
  },
  { id: 'privacy', faqs: ['see', 'analytics'] },
  { id: 'other', faqs: ['compare', 'official', 'problem'] },
] as const;

/** Every help topic, grouped. The landing page shows the most asked ones. */
export function HelpPage() {
  const { t } = useTranslation();
  return (
    <main className="container-page max-w-3xl py-8 sm:py-12">
      <BackHome section="help" />
      <h1 className="mb-2 text-3xl font-bold">{t('help.title')}</h1>
      <p className="text-support mb-8 text-lg">{t('help.lead')}</p>
      <div className="grid gap-8">
        {GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={`help-${group.id}`}>
            <h2 id={`help-${group.id}`} className="mb-3 text-xl font-semibold">
              {t(`help.groups.${group.id}`)}
            </h2>
            <div className={faqList}>
              {group.faqs.map((key) => (
                <FaqItem
                  key={key}
                  question={t(`help.faq.${key}.q`)}
                  answer={t(`help.faq.${key}.a`)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="mt-10">
        <ReportProblem />
      </div>
      <p className="text-support mt-10">
        <Link to="/about" className="text-link font-medium underline underline-offset-4">
          {t('landing.aboutLink')}
        </Link>
      </p>
    </main>
  );
}
