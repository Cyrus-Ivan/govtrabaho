import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Construction, Eye, FileQuestion, ListOrdered } from 'lucide-react';
import { EditorHeader } from '@/components/layout/EditorHeader';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Sheet } from '@/components/ui/Sheet';
import { cn } from '@/lib/cn';
import { useSession } from '@/stores/session';
import { SaveNudgeBanner } from '@/features/session/SaveNudgeBanner';
import { SECTION_COMPONENTS } from './sections';
import { PreviewPanel } from './PreviewPanel';
import { SectionNav } from './SectionNav';
import { overallProgress } from './progress';
import { GROUPS, STEPS, groupOf, isStepId, stepIndex, type StepId } from './steps';

/**
 * Wizard shell. Responsive layout (plan §6.3):
 *  - < 640px: top progress bar + bottom sheet of sections, Form/Preview tabs, sticky bottom bar
 *  - 640–1023px: left drawer of sections, preview as a slide-over, sticky bottom bar
 *  - 1024–1279px: persistent sidebar, preview as a slide-over, inline actions
 *  - ≥ 1280px: persistent sidebar + persistent side-by-side preview
 */
export function WizardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { docId?: string; step?: string };
  const docId = params.docId ?? '';
  const step: StepId = params.step && isStepId(params.step) ? params.step : 'personal';
  const status = useSession((s) => s.status);
  const profile = useSession((s) => s.profile);
  const switchProfile = useSession((s) => s.switchProfile);
  const [missing, setMissing] = useState<string | null>(null);

  // The URL decides which document is open. Only react to the URL (not to the session), so that
  // File → New or Open can activate a document just before navigating to it.
  useEffect(() => {
    if (status !== 'ready') return;
    if (useSession.getState().profile?.id === docId) return;
    let alive = true;
    void switchProfile(docId).then((ok) => {
      if (alive && !ok) setMissing(docId);
    });
    return () => {
      alive = false;
    };
  }, [docId, status, switchProfile]);

  const [sectionsOpen, setSectionsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'form' | 'preview'>('form');

  if (missing === docId) {
    return (
      <>
        <EditorHeader bare />
        <main className="container-page grid flex-1 place-items-center py-16">
          <div className="border-line bg-surface grid max-w-md justify-items-center gap-4 rounded-xl border p-8 text-center">
            <FileQuestion className="text-brand-text size-10" aria-hidden />
            <h1 className="text-xl font-bold">{t('doc.notFoundTitle')}</h1>
            <p className="text-support">{t('doc.notFoundBody')}</p>
            <Link to="/pds" className={buttonClasses('primary', 'lg')}>
              {t('doc.allDocuments')}
            </Link>
          </div>
        </main>
      </>
    );
  }

  if (status === 'loading' || !profile || profile.id !== docId) {
    return <div className="container-page text-support py-10" aria-busy="true" />;
  }

  const index = stepIndex(step);
  const total = STEPS.length;
  const prev = index > 0 ? STEPS[index - 1]!.id : null;
  const next = index < total - 1 ? STEPS[index + 1]!.id : null;
  const meta = STEPS[index]!;
  const title = t(`steps.${step}.title`);
  const group = groupOf(step);
  const groupIndex = GROUPS.indexOf(group);
  const overall = Math.round(overallProgress(profile) * 100);
  const Section = SECTION_COMPONENTS[step];

  const go = (id: StepId) => {
    setMobileView('form');
    void navigate({ to: '/pds/d/$docId/$step', params: { docId, step: id } });
    globalThis.scrollTo?.({ top: 0 });
  };

  const actions = (
    <>
      {prev ? (
        <Button
          variant="outline"
          onClick={() => go(prev)}
          leftIcon={<ArrowLeft className="size-4" aria-hidden />}
        >
          {t('wizard.back')}
        </Button>
      ) : (
        <span />
      )}
      {next && (
        <Button onClick={() => go(next)} rightIcon={<ArrowRight className="size-4" aria-hidden />}>
          {next === 'review' ? t('wizard.finish') : t('wizard.next')}
        </Button>
      )}
    </>
  );

  return (
    <>
      <EditorHeader />
      <div className="flex flex-1">
        {/* ≥1024: persistent sidebar */}
        <aside className="border-line bg-surface sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-r lg:block xl:w-80">
          <SectionNav current={step} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* <1024: progress bar with section picker and preview toggle */}
          <div className="border-line bg-surface sticky top-14 z-20 border-b sm:top-16 lg:hidden">
            <div className="container-page flex items-center gap-2 py-2">
              <button
                type="button"
                onClick={() => setSectionsOpen(true)}
                className="hover:bg-hover flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left"
                aria-haspopup="dialog"
              >
                <ListOrdered className="text-brand-text size-5 shrink-0" aria-hidden />
                <span className="min-w-0">
                  <span className="text-support block text-xs">
                    {t('wizard.partOf', {
                      current: groupIndex + 1,
                      total: GROUPS.length,
                      group: t(`groups.${group.id}`),
                    })}
                  </span>
                  <span className="block truncate text-sm font-semibold">{title}</span>
                </span>
              </button>
              <div className="hidden sm:block">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewOpen(true)}
                  leftIcon={<Eye className="size-4" aria-hidden />}
                >
                  {t('nav.preview')}
                </Button>
              </div>
            </div>
            <div
              className="bg-hover h-1"
              role="progressbar"
              aria-label={t('wizard.percentComplete', { percent: overall })}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={overall}
            >
              <div className="bg-brand h-full transition-all" style={{ width: `${overall}%` }} />
            </div>
            {/* <640: Form / Preview tabs */}
            <div
              className="container-page flex gap-1 py-2 sm:hidden"
              role="tablist"
              aria-label={t('nav.preview')}
            >
              {(['form', 'preview'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={mobileView === v}
                  onClick={() => setMobileView(v)}
                  className={cn(
                    'min-h-10 flex-1 rounded-lg text-sm font-semibold',
                    mobileView === v
                      ? 'bg-brand-weak text-brand-text'
                      : 'text-support hover:bg-hover',
                  )}
                >
                  {t(v === 'form' ? 'nav.form' : 'nav.preview')}
                </button>
              ))}
            </div>
          </div>

          <main className="flex-1 pb-28 lg:pb-12">
            {mobileView === 'preview' ? (
              <div className="sm:hidden">
                <PreviewPanel />
              </div>
            ) : null}
            <div
              className={cn(
                'mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:py-10',
                mobileView === 'preview' && 'hidden sm:block',
              )}
            >
              <SaveNudgeBanner />
              <header className="mb-6 flex items-start justify-between gap-4">
                <div>
                  {meta.item && (
                    <p className="text-brand-text mb-1 text-xs font-semibold tracking-wide uppercase">
                      {meta.item === 'WES' ? 'Attachment' : `PDS ${meta.item}`}
                    </p>
                  )}
                  <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
                  <p className="text-support mt-1">{t(`steps.${step}.description`)}</p>
                </div>
                {/* 1024–1279: the top bar is gone and there is no side preview yet (plan §6.3). */}
                <div className="hidden shrink-0 lg:block xl:hidden">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewOpen(true)}
                    leftIcon={<Eye className="size-4" aria-hidden />}
                  >
                    {t('nav.preview')}
                  </Button>
                </div>
              </header>

              <section className="border-line bg-surface rounded-xl border p-4 shadow-xs sm:p-6">
                {Section ? (
                  <Section />
                ) : (
                  <div className="text-support flex items-start gap-3">
                    <Construction className="mt-0.5 size-5 shrink-0" aria-hidden />
                    <p>{t('wizard.placeholder')}</p>
                  </div>
                )}
              </section>

              <div className="mt-8 hidden items-center justify-between gap-3 lg:flex">
                {actions}
              </div>
            </div>
          </main>

          {/* <1024: sticky bottom action bar */}
          <div className="border-line bg-surface/95 fixed inset-x-0 bottom-0 z-20 border-t backdrop-blur lg:hidden">
            <div className="container-page pb-safe flex items-center justify-between gap-3 pt-3">
              {actions}
            </div>
          </div>
        </div>

        {/* ≥1280: persistent preview */}
        <aside className="border-line bg-canvas sticky top-16 hidden h-[calc(100dvh-4rem)] w-[24rem] shrink-0 overflow-y-auto border-l xl:block 2xl:w-[30rem]">
          <PreviewPanel />
        </aside>

        <Sheet
          open={sectionsOpen}
          onOpenChange={setSectionsOpen}
          title={t('nav.sections')}
          side="responsive-left"
        >
          <SectionNav current={step} onNavigate={() => setSectionsOpen(false)} />
        </Sheet>
        <Sheet
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          title={t('wizard.previewTitle')}
          side="right"
        >
          <PreviewPanel />
        </Sheet>
      </div>
    </>
  );
}
