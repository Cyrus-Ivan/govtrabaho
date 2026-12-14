import { useState, type ReactNode } from 'react';
import { Field, inputClass } from './Field';

export interface YearFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  error?: string;
  warning?: string;
  /** Shown on blur when the text is not a 4-digit year. */
  invalidMessage: string;
  /** "YYYY" or ''. */
  value: string;
  onChange: (year: string) => void;
  onBlur?: () => void;
  className?: string;
}

/**
 * A 4-digit year. Partial input stays in the field; the profile only receives a full year or ''
 * (the stored schema accepts nothing else).
 */
export function YearField({
  value,
  onChange,
  onBlur,
  invalidMessage,
  error,
  ...field
}: YearFieldProps) {
  const [text, setText] = useState(value);
  const [synced, setSynced] = useState(value);
  const [showInvalid, setShowInvalid] = useState(false);

  if (synced !== value) {
    setSynced(value);
    const typed = /^\d{4}$/.test(text) ? text : '';
    if (typed !== value) {
      setText(value);
      setShowInvalid(false);
    }
  }

  const change = (raw: string) => {
    const next = raw.replace(/\D/g, '').slice(0, 4);
    setText(next);
    const year = next.length === 4 ? next : '';
    if (year) setShowInvalid(false);
    if (year !== value) onChange(year);
  };

  return (
    <Field {...field} error={showInvalid ? invalidMessage : error}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          value={text}
          inputMode="numeric"
          autoComplete="off"
          placeholder="yyyy"
          maxLength={4}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onChange={(e) => change(e.target.value)}
          onBlur={() => {
            setShowInvalid(text.length > 0 && text.length < 4);
            onBlur?.();
          }}
          className={`${inputClass} font-mono`}
        />
      )}
    </Field>
  );
}
