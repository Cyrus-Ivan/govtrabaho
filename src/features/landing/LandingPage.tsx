import { useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Check,
  Columns3,
  HeartHandshake,
  Lock,
  MousePointerClick,
  ShieldCheck,
} from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { FaqItem, faqList } from '@/features/pages/FaqItem';
import { profileDisplayName } from '@/model/profile';
import { useSession } from '@/stores/session';
import { HeroArt } from './HeroArt';

/** The few that matter most, so the section fits on one screen. */
const FEATURES = [
  { icon: MousePointerClick, key: 'easy' },
  { icon: HeartHandshake, key: 'free' },
  { icon: Lock, key: 'private' },
] as const;

/** The most asked questions; the help page has all of them. */
const FAQ = ['version', 'saving', 'device', 'clear', 'passphrase'] as const;

/** Each section fills at least the screen below the header (see app.css). */
const section = 'screen-section flex flex-col justify-center';
const inner = 'container-page py-6 sm:py-10';
/** Compact on phones so both hero buttons fit on one row. */
const heroButton = 'px-3 text-sm sm:min-h-12 sm:px-6 sm:text-lg';
/** Rises a little under the pointer. */
const lift = 'transition duration-200 hover:-translate-y-0.5';
const link = 'text-link font-medium underline underline-offset-4';

/**
 * GovTrabaho's front page, one full-screen section at a time: the hero, the PDS & WES Builder,
 * how it works, Compare, help, privacy, and about.
 */
export function LandingPage() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);

  // Smooth scrolling to sections applies to this page only.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('landing-page');
    return () => root.classList.remove('landing-page');
  }, []);

  return (
    <main>
      <section
        id="home"
        aria-labelledby="home-title"
        className="screen-section-first bg-brand hero-backdrop relative isolate flex flex-col justify-center overflow-clip text-white"
      >
        <HeroArt />
        <div className={`${inner} relative grid grid-cols-[minmax(0,1fr)] gap-5`}>
          <h1
            id="home-title"
            className="max-w-3xl text-[clamp(1.875rem,5vw,3.5rem)] leading-tight font-bold tracking-tight lg:max-xl:max-w-lg"
          >
            {t('landing.title')}
          </h1>
          <p className="max-w-2xl sm:text-lg lg:max-xl:max-w-lg">{t('landing.lead')}</p>
          <div className="flex max-w-2xl flex-wrap items-center gap-2 pt-2 sm:gap-3 lg:max-xl:max-w-lg">
            <Link
              to="/pds"
              className={buttonClasses(
                'primary',
                'md',
                `${heroButton} ${lift} !text-brand-text hover:!bg-kapwa-brand-50 shadow-raised shrink-0 bg-white`,
              )}
            >
              {t('landing.openBuilder')}
              <ArrowRight className="size-5" aria-hidden />
            </Link>
            <Link
              to="/compare"
              className={buttonClasses(
                'ghost',
                'md',
                `${heroButton} shrink-0 border border-white/40 text-white hover:bg-white/10`,
              )}
            >
              <Columns3 className="size-5" aria-hidden />
              {t('nav.compare')}
            </Link>
            {profile && (
              <Link
                to="/pds/d/$docId/$step"
                params={{ docId: profile.id, step: 'personal' }}
                className={buttonClasses(
                  'ghost',
                  'md',
                  `${heroButton} min-w-0 border border-white/40 text-white hover:bg-white/10`,
                )}
              >
                <span className="truncate">
                  {t('landing.continueNamed', {
                    name: profileDisplayName(profile, t('file.untitled')),
                  })}
                </span>
              </Link>
            )}
          </div>
          <p className="text-sm">{t('strip.disclaimer')}</p>
        </div>
      </section>

      <section id="builder" aria-labelledby="builder-title" className={section}>
        <div className={inner}>
          <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 id="builder-title" className="mb-2 text-2xl font-bold sm:text-3xl">
                {t('landing.featuresTitle')}
              </h2>
              <p className="text-support text-sm sm:text-lg">{t('landing.featuresLead')}</p>
            </div>
            <Link
              to="/pds"
              className={buttonClasses(
                'primary',
                'md',
                `${lift} shadow-raised shrink-0 self-start sm:self-auto`,
              )}
            >
              {t('landing.openBuilder')}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-3 sm:gap-4">
            {FEATURES.map(({ icon: Icon, key }) => (
              <li
                key={key}
                className={`${lift} border-line/60 bg-surface shadow-raised rounded-xl border p-3 sm:p-4`}
              >
                <span className="bg-brand-weak text-brand-text mb-2 grid size-9 place-items-center rounded-lg sm:mb-3 sm:size-11">
                  <Icon className="size-5 sm:size-6" aria-hidden />
                </span>
                <h3 className="mb-1 font-semibold">{t(`landing.${key}`)}</h3>
                <p className="text-support text-sm">{t(`landing.${key}Body`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="how"
        aria-labelledby="how-title"
        className={`${section} bg-surface section-inset`}
      >
        <div className={inner}>
          <p className="text-brand-text mb-1 text-sm font-semibold">{t('landing.featuresTitle')}</p>
          <h2 id="how-title" className="mb-10 text-2xl font-bold sm:text-3xl">
            {t('landing.howTitle')}
          </h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {(['how1', 'how2', 'how3'] as const).map((key, i) => (
              <li
                key={key}
                className="md:before:bg-line-strong relative flex gap-4 md:flex-col md:before:absolute md:before:top-5 md:before:-right-4 md:before:left-14 md:before:h-px md:last:before:hidden"
              >
                <span
                  className="bg-brand shadow-raised grid size-10 shrink-0 place-items-center rounded-full text-lg font-bold text-white"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="mb-1 text-lg font-semibold">{t(`landing.${key}`)}</h3>
                  <p className="text-support">{t(`landing.${key}Body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="compare" aria-labelledby="compare-title" className={section}>
        <div className={`${inner} max-w-3xl`}>
          <span className="bg-brand shadow-raised mb-5 grid size-16 place-items-center rounded-2xl text-white">
            <Columns3 className="size-9" aria-hidden />
          </span>
          <h2 id="compare-title" className="mb-3 text-2xl font-bold sm:text-3xl">
            {t('nav.compare')}
          </h2>
          <p className="text-support mb-6 sm:text-lg">{t('landing.compareLead')}</p>
          <ul className="mb-8 grid gap-3">
            {(['compare1', 'compare2', 'compare3'] as const).map((key) => (
              <li key={key} className="flex gap-3">
                <Check className="text-brand-text mt-0.5 size-5 shrink-0" aria-hidden />
                {t(`landing.${key}`)}
              </li>
            ))}
          </ul>
          <Link to="/compare" className={buttonClasses('primary', 'md', `${lift} shadow-raised`)}>
            {t('landing.openCompare')}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <section
        id="help"
        aria-labelledby="help-title"
        className={`${section} bg-surface section-inset`}
      >
        <div className={`${inner} max-w-3xl`}>
          <h2 id="help-title" className="mb-2 text-2xl font-bold sm:text-3xl">
            {t('landing.helpTitle')}
          </h2>
          <p className="text-support mb-6 sm:text-lg">{t('landing.helpLead')}</p>
          <div className={`${faqList} shadow-raised mb-6`}>
            {FAQ.map((key) => (
              <FaqItem
                key={key}
                question={t(`help.faq.${key}.q`)}
                answer={t(`help.faq.${key}.a`)}
              />
            ))}
          </div>
          <Link to="/help" className={link}>
            {t('landing.moreHelp')}
          </Link>
        </div>
      </section>

      <section id="privacy" aria-labelledby="privacy-title" className={section}>
        <div className={`${inner} max-w-3xl`}>
          <span className="bg-brand shadow-raised mb-5 grid size-16 place-items-center rounded-2xl text-white">
            <ShieldCheck className="size-9" aria-hidden />
          </span>
          <h2 id="privacy-title" className="mb-3 text-2xl font-bold sm:text-3xl">
            {t('landing.privacyTitle')}
          </h2>
          <p className="text-support mb-6 sm:text-lg">{t('landing.privacyBody')}</p>
          <Link to="/privacy" className={link}>
            {t('landing.privacyLink')}
          </Link>
        </div>
      </section>

      {/* The last screen also holds the footer, so it never shows half a section. */}
      <div id="about" className="screen-section bg-surface section-inset flex flex-col">
        <section aria-labelledby="about-title" className="flex flex-1 flex-col justify-center">
          <div className={`${inner} max-w-3xl`}>
            <h2 id="about-title" className="mb-3 text-2xl font-bold sm:text-3xl">
              {t('landing.aboutTitle')}
            </h2>
            <p className="text-support mb-6 sm:text-lg">{t('landing.aboutBody')}</p>
            <Link to="/about" className={link}>
              {t('landing.aboutLink')}
            </Link>
          </div>
        </section>
        <Footer />
      </div>
    </main>
  );
}
