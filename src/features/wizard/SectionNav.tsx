import { useId, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useSession } from '@/stores/session';
import { groupProgress, stepProgress } from './progress';
import { GROUPS, groupOf, type GroupId, type StepId } from './steps';

interface SectionNavProps {
  current: StepId;
  onNavigate?: () => void;
}

/** Small ring that fills with a section's progress; a check mark when complete. */
function ProgressRing({ value }: { value: number }) {
  if (value >= 1) {
    return (
      <span
        className="bg-success grid size-5 shrink-0 place-items-center rounded-full text-white"
        aria-hidden
      >
        <Check className="size-3.5" strokeWidth={3} />
      </span>
    );
  }
  const r = 7;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 20 20" className="size-5 shrink-0 -rotate-90" aria-hidden>
      <circle cx="10" cy="10" r={r} fill="none" strokeWidth="2.5" className="stroke-line-strong" />
      {value > 0 && (
        <circle
          cx="10"
          cy="10"
          r={r}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={`${value * c} ${c}`}
          className="stroke-brand"
        />
      )}
    </svg>
  );
}

/**
 * Wizard navigation: a few parts, each with its own list of sections and a progress bar that fills
 * as those sections are completed (plan FR-1.2). The part being worked on starts expanded.
 */
export function SectionNav({ current, onNavigate }: SectionNavProps) {
  const { t } = useTranslation();
  const baseId = useId();
  const profile = useSession((s) => s.profile);
  const currentGroup = groupOf(current).id;
  // The part being worked on is open by default; the user's own clicks override that.
  const [toggled, setToggled] = useState<Partial<Record<GroupId, boolean>>>({});
  const isExpanded = (id: GroupId) => toggled[id] ?? id === currentGroup;

  const progress = useMemo(() => {
    if (!profile) return null;
    return {
      groups: Object.fromEntries(GROUPS.map((g) => [g.id, groupProgress(profile, g.id)])) as Record<
        GroupId,
        number
      >,
      steps: Object.fromEntries(
        GROUPS.flatMap((g) => g.steps).map((s) => [s, stepProgress(profile, s)]),
      ) as Record<StepId, number | null>,
    };
  }, [profile]);

  const toggle = (id: GroupId) => setToggled((prev) => ({ ...prev, [id]: !isExpanded(id) }));

  return (
    <nav aria-label={t('nav.sections')}>
      <ol className="grid grid-cols-[minmax(0,1fr)] gap-1 p-2">
        {GROUPS.map((group, gi) => {
          const title = t(`groups.${group.id}`);
          const value = progress?.groups[group.id] ?? 0;
          const percent = Math.round(value * 100);
          const isOpen = isExpanded(group.id);
          const isCurrent = group.id === currentGroup;
          const listId = `${baseId}-${group.id}`;
          return (
            <li key={group.id} className={cn('rounded-xl', isCurrent && 'bg-canvas')}>
              <button
                type="button"
                onClick={() => toggle(group.id)}
                aria-expanded={isOpen}
                aria-controls={listId}
                className="hover:bg-hover flex min-h-12 w-full items-center gap-3 rounded-xl px-3 pt-2.5 text-left"
              >
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold',
                    value >= 1
                      ? 'bg-success text-white'
                      : isCurrent
                        ? 'bg-brand text-white'
                        : 'bg-hover text-support',
                  )}
                  aria-hidden
                >
                  {value >= 1 ? <Check className="size-4" strokeWidth={3} /> : gi + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</span>
                <span className="text-support text-xs tabular-nums">{percent}%</span>
                <ChevronDown
                  className={cn(
                    'text-support size-4 shrink-0 transition-transform',
                    isOpen && 'rotate-180',
                  )}
                  aria-hidden
                />
              </button>
              <div
                role="progressbar"
                aria-label={t('wizard.groupProgress', { group: title, percent })}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="bg-hover mx-3 mt-2 mb-2.5 ml-[3.25rem] h-1.5 overflow-hidden rounded-full"
              >
                <div
                  className={cn(
                    'h-full rounded-full transition-[width] duration-500',
                    value >= 1 ? 'bg-success' : 'bg-brand',
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
              {isOpen && (
                <ol
                  id={listId}
                  className="border-line mb-2 ml-[1.625rem] grid gap-0.5 border-l pl-3"
                >
                  {group.steps.map((step) => {
                    const active = step === current;
                    const stepValue = progress?.steps[step] ?? 0;
                    return (
                      <li key={step}>
                        <Link
                          to="/pds/$step"
                          params={{ step }}
                          onClick={onNavigate}
                          aria-current={active ? 'step' : undefined}
                          className={cn(
                            'flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm',
                            active
                              ? 'bg-brand-weak text-brand-text font-semibold'
                              : 'text-strong hover:bg-hover',
                          )}
                        >
                          {stepValue === null ? (
                            <span className="size-5 shrink-0" aria-hidden />
                          ) : (
                            <ProgressRing value={stepValue} />
                          )}
                          <span className="min-w-0 flex-1 truncate">
                            {t(`steps.${step}.title`)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
