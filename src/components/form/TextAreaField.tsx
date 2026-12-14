import type { ReactNode } from 'react';
import { LONG_TEXT_MAX } from '@/model/constants';
import { cn } from '@/lib/cn';
import { Field, inputClass } from './Field';

export interface TextAreaFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  error?: string;
  warning?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Must not exceed the schema limit for the field (see LONG_TEXT_MAX). */
  maxLength?: number;
  rows?: number;
  className?: string;
}

/** Several lines of free text, e.g. the details asked for after a Yes answer. */
export function TextAreaField({
  value,
  onChange,
  onBlur,
  maxLength = LONG_TEXT_MAX,
  rows = 3,
  ...field
}: TextAreaFieldProps) {
  return (
    <Field {...field}>
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          value={value}
          rows={rows}
          maxLength={maxLength}
          autoComplete="off"
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={cn(inputClass, 'py-2.5 leading-snug')}
        />
      )}
    </Field>
  );
}
