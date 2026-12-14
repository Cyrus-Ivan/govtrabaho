import { useState, type ReactNode } from 'react';
import { autoSlash, formatDate, parseDate, type DateFormat } from '@/lib/dates';
import { Field, inputClass } from './Field';

export interface DateFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  /** Error from validation (e.g. a date in the future). */
  error?: string;
  warning?: string;
  /** Shown on blur when the typed text is not a real date. */
  invalidMessage: string;
  /** ISO date (YYYY-MM-DD) or ''. */
  value: string;
  onChange: (iso: string) => void;
  onBlur?: () => void;
  /** The selected form version's format. */
  format: DateFormat;
  className?: string;
}

/**
 * A date typed in the form version's numeric format (dd/mm/yyyy or mm/dd/yyyy). The typed text is
 * kept while incomplete; the profile only ever receives a real ISO date or ''.
 */
export function DateField({
  value,
  onChange,
  onBlur,
  format,
  invalidMessage,
  error,
  ...field
}: DateFieldProps) {
  const [text, setText] = useState(() => formatDate(value, format));
  const [synced, setSynced] = useState({ value, format });
  const [showInvalid, setShowInvalid] = useState(false);

  // Follow outside changes (file opened, version switched) unless the text already means that date.
  if (synced.value !== value || synced.format !== format) {
    setSynced({ value, format });
    // Incomplete text stores '' (see change()), so it counts as matching an empty value.
    if ((parseDate(text, format) ?? '') !== value || synced.format !== format) {
      setText(formatDate(value, format));
      setShowInvalid(false);
    }
  }

  const change = (raw: string) => {
    const next = autoSlash(raw, text);
    setText(next);
    const iso = parseDate(next, format);
    if (iso !== null) {
      setShowInvalid(false);
      if (iso !== value) onChange(iso);
    } else if (value !== '') {
      onChange('');
    }
  };

  const blur = () => {
    const iso = parseDate(text, format);
    setShowInvalid(iso === null);
    if (iso) setText(formatDate(iso, format));
    onBlur?.();
  };

  return (
    <Field {...field} error={showInvalid ? invalidMessage : error}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          value={text}
          inputMode="numeric"
          autoComplete="off"
          placeholder={format}
          maxLength={10}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onChange={(e) => change(e.target.value)}
          onBlur={blur}
          className={`${inputClass} font-mono`}
        />
      )}
    </Field>
  );
}
