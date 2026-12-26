import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, CheckCircle2, CircleAlert, Eraser, FileText, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useEraseDocument } from '@/features/documents/navigation';
import { sortNewestFirst } from '@/forms/learning';
import { validateAll, type Issue, type IssueCode } from '@/forms/validate';
import { VERSION_INFO, type PdsVersionId } from '@/forms/versions';
import { sortWorkByDate } from '@/forms/work';
import type { Profile } from '@/model/profile';
import { requestSave } from '@/stores/fileUi';
import { openPreview } from '@/stores/previewUi';
import { useSession } from '@/stores/session';
import { stepProgress } from './progress';
import { STEP_IDS, type StepId } from './steps';

/** The wizard step where an issue's field lives, from the first part of its path. */
const STEP_OF_PATH: Record<string, StepId> = {
  personal: 'personal',
  family: 'family',
  education: 'education',
  eligibility: 'eligibility',
  work: 'work',
  voluntary: 'voluntary',
  learning: 'learning',
  other: 'other',
  questions: 'questions',
  references: 'references',
  declaration: 'references',
  wes: 'wes',
};

const RULE_KEY = {
  'pds-2026': 'review.rule_pds2026',
  'pds-2025': 'review.rule_pds2025',
  'pds-2017': 'review.rule_pds2017',
} as const satisfies Record<PdsVersionId, string>;

/** Problems the Review screen can put right itself. */
const QUICK_FIX: Partial<
  Record<IssueCode, { label: 'work.sort' | 'learning.sort'; apply: (p: Profile) => void }>
> = {
  workOrder: {
    label: 'work.sort',
    apply: (p) => void (p.work.items = sortWorkByDate(p.work.items)),
  },
  learningOrder: {
    label: 'learning.sort',
    apply: (p) => void (p.learning.items = sortNewestFirst(p.learning.items)),
  },
};

function IssueGroups({
  issues,
  docId,
}: {
  issues: Array<Issue & { step: StepId }>;
  docId: string;
}) {
  const { t } = useTranslation();
  const update = useSession((s) => s.update);
  const steps = STEP_IDS.filter((s) => issues.some((i) => i.step === s));
  return (
    <ul className="grid grid-cols-1 gap-3">
      {steps.map((step) => {
        const title = t(`steps.${step}.title`);
        // The same message can repeat across list entries; once is enough here.
        const messages = [
          ...new Set(
            issues
              .filter((i) => i.step === step)
              .map((i) => t(`issues.${i.code}` as never, i.params ?? {}) as string),
          ),
        ];
        const fixes = issues.flatMap((i) =>
          i.step === step && QUICK_FIX[i.code] ? [QUICK_FIX[i.code]!] : [],
        );
        return (
          <li key={step} className="border-line rounded-lg border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold">{title}</h4>
              <Link
                to="/pds/d/$docId/$step"
                params={{ docId, step }}
                className="text-link min-h-11 content-center text-sm font-semibold underline underline-offset-2"
              >
                {t('review.fix', { section: title })}
              </Link>
            </div>
            <ul className="text-support mt-1 list-disc pl-5 text-sm">
              {messages.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            {fixes.map((fix) => (
              <Button
                key={fix.label}
                variant="outline"
                size="sm"
                className="mt-2 min-h-11"
                onClick={() => update(fix.apply)}
              >
                {t(fix.label)}
              </Button>
            ))}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The end of the wizard (plan FR-4.1): everything that still needs attention, each with a link to
 * its section, what the chosen version requires, and the way to print and export.
 */
export function ReviewStep() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const erase = useEraseDocument();
  const issues = useMemo(
    () =>
      profile
        ? validateAll(profile).map((i) => ({
            ...i,
            step: STEP_OF_PATH[i.path.split('.')[0]!] ?? 'review',
          }))
        : [],
    [profile],
  );
  if (!profile) return null;

  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');
  const incomplete = STEP_IDS.filter((s) => (stepProgress(profile, s) ?? 1) < 1);
  const version = VERSION_INFO[profile.meta.pdsVersion];
  const ready = errors.length === 0 && incomplete.length === 0;

  return (
    <div className="grid grid-cols-1 gap-8">
      {ready ? (
        <section className="bg-success-weak text-success-text flex items-start gap-3 rounded-lg p-4">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <h2 className="font-bold">{t('review.readyTitle')}</h2>
            <p className="text-sm">{t('review.readyBody')}</p>
          </div>
        </section>
      ) : null}

      {incomplete.length > 0 && (
        <section className="grid grid-cols-1 gap-2" aria-labelledby="review-incomplete">
          <h2 id="review-incomplete" className="text-lg font-bold">
            {t('review.incompleteTitle')}
          </h2>
          <p className="text-support text-sm">{t('review.incompleteHint')}</p>
          <ul className="flex flex-wrap gap-2">
            {incomplete.map((step) => (
              <li key={step}>
                <Link
                  to="/pds/d/$docId/$step"
                  params={{ docId: profile.id, step }}
                  className="border-line hover:bg-hover inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold"
                >
                  {t(`steps.${step}.title`)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {errors.length > 0 && (
        <section className="grid grid-cols-1 gap-3" aria-labelledby="review-errors">
          <h2 id="review-errors" className="flex items-center gap-2 text-lg font-bold">
            <CircleAlert className="text-danger-text size-5 shrink-0" aria-hidden />
            {t('review.errorsTitle')}
            <span className="text-support text-sm font-normal">
              {t('review.summary', { count: errors.length })}
            </span>
          </h2>
          <IssueGroups issues={errors} docId={profile.id} />
        </section>
      )}

      {warnings.length > 0 && (
        <section className="grid grid-cols-1 gap-3" aria-labelledby="review-warnings">
          <h2 id="review-warnings" className="flex items-center gap-2 text-lg font-bold">
            <AlertTriangle className="text-warning-text size-5 shrink-0" aria-hidden />
            {t('review.warningsTitle')}
            <span className="text-support text-sm font-normal">
              {t('review.warningsSummary', { count: warnings.length })}
            </span>
          </h2>
          <IssueGroups issues={warnings} docId={profile.id} />
        </section>
      )}

      <section className="grid grid-cols-1 gap-2" aria-labelledby="review-version">
        <h2 id="review-version" className="text-lg font-bold">
          {t('review.versionTitle')}
        </h2>
        <p className="font-semibold">
          {version.title}{' '}
          <span className="text-support font-normal">
            · {t(`version.${version.status}`)} · {version.legalBasis}
          </span>
        </p>
        <p className="text-sm">{t(RULE_KEY[profile.meta.pdsVersion])}</p>
        <p className="text-support text-sm">{t('review.versionChange')}</p>
      </section>

      <section className="grid grid-cols-1 gap-3" aria-labelledby="review-export">
        <div>
          <h2 id="review-export" className="text-lg font-bold">
            {t('review.exportTitle')}
          </h2>
          <p className="text-support mt-1 text-sm">{t('review.exportLead')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => openPreview('pds')}
            leftIcon={<FileText className="size-4" aria-hidden />}
          >
            {t('review.openPds')}
          </Button>
          <Button
            variant="outline"
            onClick={() => openPreview('wes')}
            leftIcon={<FileText className="size-4" aria-hidden />}
          >
            {t('review.openWes')}
          </Button>
          <Button
            variant="outline"
            onClick={() => requestSave()}
            leftIcon={<Save className="size-4" aria-hidden />}
          >
            {t('review.saveFile')}
          </Button>
        </div>
        <p className="text-support text-sm">{t('review.saveHint')}</p>
      </section>

      <section
        className="border-line grid grid-cols-1 gap-3 border-t pt-6"
        aria-labelledby="review-erase"
      >
        <div>
          <h2 id="review-erase" className="text-lg font-bold">
            {t('review.eraseTitle')}
          </h2>
          <p className="text-support mt-1 text-sm">{t('review.eraseBody')}</p>
        </div>
        <Button
          variant="outline"
          className="justify-self-start"
          onClick={() => void erase()}
          leftIcon={<Eraser className="size-4" aria-hidden />}
        >
          {t('doc.erase')}
        </Button>
      </section>
    </div>
  );
}
