import type { ReactNode } from 'react';
import { Field, inputClass } from './Field';

export interface SelectFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  error?: string;
  warning?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: ReadonlyArray<{ value: string; label: string }>;
  /** Text of the empty first option. */
  placeholder: string;
  autoComplete?: string;
  className?: string;
}

/** Native select: the most reliable picker on phones and with screen readers. */
export function SelectField({
  value,
  onChange,
  onBlur,
  options,
  placeholder,
  autoComplete,
  ...field
}: SelectFieldProps) {
  return (
    <Field {...field}>
      {({ id, describedBy, invalid }) => (
        <select
          id={id}
          value={value}
          autoComplete={autoComplete}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={inputClass}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
