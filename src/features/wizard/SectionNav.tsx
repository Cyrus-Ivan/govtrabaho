import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Circle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { STEPS, type StepId } from './steps';

interface SectionNavProps {
  current: StepId;
  onNavigate?: () => void;
  /** Compact = icon-only labels hidden (used for narrow sidebars). */
  compact?: boolean;
}

/** List of wizard sections with status (plan FR-1.2). Status validation arrives in Phase 3. */
export function SectionNav({ current, onNavigate, compact = false }: SectionNavProps) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t('nav.sections')}>
      <ol className="grid grid-cols-[minmax(0,1fr)] gap-0.5 p-2">
        {STEPS.map((step, i) => {
          const active = step.id === current;
          const Icon = step.icon;
          return (
            <li key={step.id}>
              <Link
                to="/pds/$step"
                params={{ step: step.id }}
                onClick={onNavigate}
                aria-current={active ? 'step' : undefined}
                title={compact ? t(`steps.${step.id}.title`) : undefined}
                className={cn(
                  'group flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm',
                  active
                    ? 'bg-brand-weak text-brand-text font-semibold'
                    : 'text-strong hover:bg-hover',
                )}
              >
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold',
                    active ? 'bg-brand text-white' : 'bg-hover text-support',
                  )}
                  aria-hidden
                >
                  {i + 1}
                </span>
                <Icon className="text-support size-4 shrink-0" aria-hidden />
                <span className={cn('flex-1 truncate', compact && 'sr-only')}>
                  {t(`steps.${step.id}.title`)}
                </span>
                {!compact && <Circle className="text-disabled size-3.5 shrink-0" aria-hidden />}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
