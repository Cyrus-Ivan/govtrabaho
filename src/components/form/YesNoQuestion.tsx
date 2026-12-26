import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';
import { ChoiceGroup } from './ChoiceGroup';

export interface YesNoQuestionProps {
  /** The official question wording. */
  question: ReactNode;
  /** Small text before the question, e.g. the item letter printed on the form ("a."). */
  item?: string;
  /** Plain-language help shown under the official wording. */
  help?: ReactNode;
  value: boolean | null;
  onChange: (answer: boolean) => void;
  error?: string;
  onBlur?: () => void;
  /** Follow-up fields, shown only after a Yes answer (their data is kept on No). */
  children?: ReactNode;
  className?: string;
}

/**
 * One Yes/No question as a card: the official wording, plain-language help, large Yes and No
 * buttons (native radios), and the follow-up fields once the answer is Yes.
 */
export function YesNoQuestion({
  question,
  item,
  help,
  value,
  onChange,
  error,
  onBlur,
  children,
  className,
}: YesNoQuestionProps) {
  const { t } = useTranslation();
  const choice = value === null ? null : value ? 'yes' : 'no';
  return (
    <div
      className={cn(
        'border-line bg-canvas @container grid gap-4 rounded-lg border p-3 sm:p-4',
        className,
      )}
    >
      <ChoiceGroup
        legend={question}
        item={item}
        description={help}
        options={[
          { value: 'yes', label: t('form.yes') },
          { value: 'no', label: t('form.no') },
        ]}
        value={choice}
        onChange={(v) => onChange(v === 'yes')}
        error={error}
        onBlur={onBlur}
      />
      {value === true && children && (
        <div className="border-line-brand grid grid-cols-1 gap-4 border-l-4 pl-3 @lg:grid-cols-2">
          {children}
        </div>
      )}
    </div>
  );
}
