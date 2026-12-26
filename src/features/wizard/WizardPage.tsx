import { unlessLeaving } from '@/lib/leaving';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, FileQuestion, ListOrdered } from 'lucide-react';
import { EditorHeader } from '@/components/layout/EditorHeader';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { StorageProblem } from '@/components/ui/StorageProblem';
import { Sheet } from '@/components/ui/Sheet';
import { usePreviewUi } from '@/stores/previewUi';
import { startSession, useSession } from '@/stores/session';
import { SaveNudgeBanner } from '@/features/session/SaveNudgeBanner';
import { TabConflictBanner } from '@/features/session/TabConflictBanner';
import '@/i18n/form';
import { SECTION_COMPONENTS } from './sections';
import { SectionNav } from './SectionNav';
import { overallProgress } from './progress';
import { GROUPS, STEPS, groupOf, isStepId, stepIndex, type StepId } from './steps';

/** The full-screen preview loads on first use, with the form renderer and its fonts. */
const PreviewModal = lazy(
  unlessLeaving(() =>
    import('@/features/preview/PreviewModal').then((m) => ({ default: m.PreviewModal })),
  ),
);

/**
 * Wizard shell: one section at a time. The form preview is a full-screen overlay opened from
 * Export in the header (or File → Export…), at every screen size. Responsive layout (plan §6.3):
 *  - < 640px: top progress bar + bottom sheet of sections, sticky bottom bar
 *  - 640–1023px: left drawer of sections, sticky bottom bar
 *  - ≥ 1024px: persistent sidebar, inline actions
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

  useEffect(startSession, []);

  // The URL decides which document is open. Only react to the URL (not to the session), so that
  // File → New or Open can activate a document just before navigating to it.
  useEffect(() => {
    if (status !== 'ready') return;
    if (useSession.getState().profile?.id === docId) return;
    let alive = true;
    switchProfile(docId).then(
      (ok) => {
        if (alive && !ok) setMissing(docId);
      },
      () => useSession.setState({ status: 'error' }),
    );
    return () => {
      alive = false;
    };
  }, [docId, status, switchProfile]);

  const [sectionsOpen, setSectionsOpen] = useState(false);
  const previewOpen = usePreviewUi((s) => s.open);
  const setPreviewOpen = usePreviewUi((s) => s.setOpen);
  // Close the preview when leaving the editor, so it does not reopen on the next visit.
  useEffect(() => () => setPreviewOpen(false), [setPreviewOpen]);

  // A new section starts at its heading, for keyboard and screen reader users too.
  const heading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  // Opening the document's own file from the not-found page makes it the active one.
  if (missing === docId && profile?.id !== docId) {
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

  if (status === 'error')
    return (
      <>
        <EditorHeader bare />
        <main className="container-page grid flex-1 place-items-center py-16">
          <StorageProblem onRetry={() => void useSession.getState().init()} />
        </main>
      </>
    );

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
      <div className="flex flex-1" data-editor>
        {/* ≥1024: persistent sidebar */}
        <aside className="border-line bg-surface sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-r lg:block xl:w-80">
          <SectionNav current={step} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* <1024: progress bar with section picker */}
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
          </div>

          <main className="flex-1 pb-28 lg:pb-12">
            <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:py-10">
              <TabConflictBanner step={step} />
              <SaveNudgeBanner />
              <header className="mb-6">
                <div>
                  {meta.item && (
                    <p className="text-brand-text mb-1 text-xs font-semibold tracking-wide uppercase">
                      {meta.item === 'WES' ? t('wizard.attachment') : `PDS ${meta.item}`}
                    </p>
                  )}
                  <h1
                    ref={heading}
                    tabIndex={-1}
                    className="text-2xl font-bold outline-offset-4 sm:text-3xl"
                  >
                    {title}
                  </h1>
                  <p className="text-support mt-1">{t(`steps.${step}.description`)}</p>
                </div>
              </header>

              <section className="border-line bg-surface rounded-xl border p-4 shadow-xs sm:p-6">
                <Section />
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

        <Sheet
          open={sectionsOpen}
          onOpenChange={setSectionsOpen}
          title={t('nav.sections')}
          side="responsive-left"
          closeLabel={t('file.close')}
        >
          <SectionNav current={step} onNavigate={() => setSectionsOpen(false)} />
        </Sheet>
        {previewOpen && (
          <Suspense fallback={null}>
            <PreviewModal open={previewOpen} onOpenChange={setPreviewOpen} />
          </Suspense>
        )}
      </div>
    </>
  );
}
