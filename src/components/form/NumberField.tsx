import type { ReactNode } from 'react';
import { parseDecimal } from '@/lib/numbers';
import { Field, inputClass } from './Field';
import { useDraftValue } from './useDraftValue';

export interface NumberFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  error?: string;
  warning?: string;
  /** Shown on blur when the text is not a number. */
  invalidMessage: string;
  value: number | null;
  onChange: (value: number | null) => void;
  onBlur?: () => void;
  /** Unit shown after the input, e.g. "m" or "kg". */
  unit?: string;
  placeholder?: string;
  className?: string;
  /** Shown under the input, e.g. a button that corrects the value. */
  action?: ReactNode;
}

/** A decimal number (height, weight). Keeps the typed text; stores a number or null. */
export function NumberField({
  value,
  onChange,
  onBlur,
  unit,
  placeholder,
  invalidMessage,
  error,
  action,
  ...field
}: NumberFieldProps) {
  const draft = useDraftValue<number | null>({
    value,
    empty: null,
    format: (n) => (n === null ? '' : String(n)),
    parse: (text) => {
      const n = parseDecimal(text);
      return Number.isNaN(n) ? { ok: false } : { ok: true, value: n };
    },
    onChange,
  });

  return (
    <Field {...field} error={draft.invalid ? invalidMessage : error}>
      {({ id, describedBy, invalid }) => (
        <>
          <div className="relative">
            <input
              id={id}
              value={draft.text}
              inputMode="decimal"
              autoComplete="off"
              placeholder={placeholder}
              maxLength={8}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              onChange={(e) => draft.change(e.target.value)}
              onBlur={() => {
                draft.blur();
                onBlur?.();
              }}
              className={`${inputClass} ${unit ? 'pr-12' : ''}`}
            />
            {unit && (
              <span
                className="text-support pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm"
                aria-hidden
              >
                {unit}
              </span>
            )}
          </div>
          {action}
        </>
      )}
    </Field>
  );
}
