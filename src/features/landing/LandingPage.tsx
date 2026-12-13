import { Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  FileStack,
  FolderOpen,
  HeartHandshake,
  Lock,
  Save,
  Smartphone,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { useSession } from '@/stores/session';
import { requestOpen } from '@/stores/fileUi';
import { profileDisplayName } from '@/model/profile';

export function LandingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const profile = useSession((s) => s.profile);
  const startNew = useSession((s) => s.startNew);

  const start = async () => {
    await startNew();
    await navigate({ to: '/pds/$step', params: { step: 'personal' } });
  };

  const values = [
    { icon: HeartHandshake, title: t('landing.free'), body: t('landing.freeBody') },
    { icon: Lock, title: t('landing.private'), body: t('landing.privateBody') },
    { icon: FileStack, title: t('landing.versions'), body: t('landing.versionsBody') },
    { icon: Smartphone, title: t('landing.mobile'), body: t('landing.mobileBody') },
  ];

  return (
    <main>
      <section className="from-kapwa-brand-900 to-kapwa-brand-700 dark:from-kapwa-brand-950 dark:to-kapwa-gray-950 bg-gradient-to-b text-white">
        <div className="container-page grid gap-6 py-12 sm:py-16 lg:py-24">
          <h1 className="max-w-3xl text-[clamp(1.875rem,5vw,3.25rem)] leading-tight font-bold tracking-tight">
            {t('landing.title')}
          </h1>
          <p className="max-w-2xl text-base text-white/85 sm:text-lg">{t('landing.lead')}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {profile ? (
              <>
                <Link
                  to="/pds/$step"
                  params={{ step: 'personal' }}
                  className={buttonClasses(
                    'primary',
                    'lg',
                    '!text-kapwa-brand-900 hover:!bg-kapwa-brand-50 bg-white',
                  )}
                >
                  {t('landing.continueNamed', { name: profileDisplayName(profile) })}
                  <ArrowRight className="size-5" aria-hidden />
                </Link>
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-white hover:bg-white/10"
                  onClick={start}
                >
                  {t('landing.start')}
                </Button>
              </>
            ) : (
              <Button
                size="lg"
                className="!text-kapwa-brand-900 hover:!bg-kapwa-brand-50 bg-white"
                onClick={start}
                rightIcon={<ArrowRight className="size-5" aria-hidden />}
              >
                {t('landing.start')}
              </Button>
            )}
            <Button
              size="lg"
              variant="ghost"
              className="border border-white/40 text-white hover:bg-white/10"
              onClick={() => requestOpen()}
              leftIcon={<FolderOpen className="size-5" aria-hidden />}
            >
              {t('landing.open')}
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16" aria-labelledby="values-title">
        <h2 id="values-title" className="mb-6 text-2xl font-bold">
          {t('landing.valuesTitle')}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {values.map(({ icon: Icon, title, body }) => (
            <li key={title} className="border-line bg-surface rounded-xl border p-5 shadow-xs">
              <Icon className="text-brand-text mb-3 size-7" aria-hidden />
              <h3 className="mb-1 font-semibold">{title}</h3>
              <p className="text-support text-sm">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page grid gap-4 pb-16 md:grid-cols-2">
        <article className="border-line bg-surface rounded-xl border p-6">
          <h2 className="mb-2 text-lg font-bold">{t('landing.versionTitle')}</h2>
          <p className="text-support">{t('landing.versionBody')}</p>
        </article>
        <article className="border-line bg-surface rounded-xl border p-6">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold">
            <Save className="text-brand-text size-5" aria-hidden />
            {t('landing.savingTitle')}
          </h2>
          <p className="text-support">{t('landing.savingBody')}</p>
        </article>
      </section>
    </main>
  );
}
