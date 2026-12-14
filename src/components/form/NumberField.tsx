import { useState, type ReactNode } from 'react';
import { parseDecimal } from '@/lib/numbers';
import { Field, inputClass } from './Field';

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
  ...field
}: NumberFieldProps) {
  const [text, setText] = useState(() => (value === null ? '' : String(value)));
  const [synced, setSynced] = useState(value);
  const [showInvalid, setShowInvalid] = useState(false);

  if (synced !== value) {
    setSynced(value);
    const typed = parseDecimal(text);
    if (!(typed === value || (Number.isNaN(typed) && value === null))) {
      setText(value === null ? '' : String(value));
      setShowInvalid(false);
    }
  }

  const change = (next: string) => {
    setText(next);
    const n = parseDecimal(next);
    if (n === null || !Number.isNaN(n)) {
      setShowInvalid(false);
      if (n !== value) onChange(n);
    } else if (value !== null) {
      onChange(null);
    }
  };

  return (
    <Field {...field} error={showInvalid ? invalidMessage : error}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <input
            id={id}
            value={text}
            inputMode="decimal"
            autoComplete="off"
            placeholder={placeholder}
            maxLength={8}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            onChange={(e) => change(e.target.value)}
            onBlur={() => {
              setShowInvalid(Number.isNaN(parseDecimal(text)));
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
      )}
    </Field>
  );
}
