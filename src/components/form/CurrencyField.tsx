import type { ReactNode } from 'react';
import { formatAmount, parseAmount } from '@/lib/numbers';
import { Field, inputClass } from './Field';
import { useDraftValue } from './useDraftValue';

export interface CurrencyFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  error?: string;
  warning?: string;
  /** Shown on blur when the text is not an amount. */
  invalidMessage: string;
  value: number | null;
  onChange: (value: number | null) => void;
  onBlur?: () => void;
  className?: string;
}

/**
 * A peso amount in figures. Accepts "21877" or "21,877.00"; shows "21,877.00" after leaving the
 * field and stores a number or null.
 */
export function CurrencyField({
  value,
  onChange,
  onBlur,
  invalidMessage,
  error,
  ...field
}: CurrencyFieldProps) {
  const draft = useDraftValue<number | null>({
    value,
    empty: null,
    format: (n) => (n === null ? '' : formatAmount(n)),
    parse: (text) => {
      const n = parseAmount(text);
      return Number.isNaN(n) ? { ok: false } : { ok: true, value: n };
    },
    onChange,
  });

  return (
    <Field {...field} error={draft.invalid ? invalidMessage : error}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <span
            className="text-support pointer-events-none absolute inset-y-0 left-3 grid place-items-center"
            aria-hidden
          >
            ₱
          </span>
          <input
            id={id}
            value={draft.text}
            inputMode="decimal"
            autoComplete="off"
            maxLength={16}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            onChange={(e) => draft.change(e.target.value)}
            onBlur={() => {
              draft.blur();
              onBlur?.();
            }}
            className={`${inputClass} pl-8 tabular-nums`}
          />
        </div>
      )}
    </Field>
  );
}
