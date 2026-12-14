import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { TEXT_MAX } from '@/model/constants';
import { cn } from '@/lib/cn';
import { Field, inputClass } from './Field';

export interface TextFieldProps {
  label: ReactNode;
  item?: string;
  hint?: ReactNode;
  error?: string;
  warning?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Must not exceed the schema limit for the field (see TEXT_MAX). */
  maxLength?: number;
  type?: 'text' | 'email' | 'tel';
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode'];
  autoComplete?: string;
  placeholder?: string;
  /** Monospaced digits, for ID numbers. */
  mono?: boolean;
  /** Suggested values shown while typing (the user can still type anything). */
  suggestions?: readonly string[];
  className?: string;
}

export function TextField({
  value,
  onChange,
  onBlur,
  maxLength = TEXT_MAX,
  type = 'text',
  inputMode,
  autoComplete,
  placeholder,
  mono,
  suggestions,
  ...field
}: TextFieldProps) {
  const listId = useId();
  return (
    <Field {...field}>
      {({ id, describedBy, invalid }) => (
        <>
          <input
            id={id}
            list={suggestions ? listId : undefined}
            type={type}
            value={value}
            maxLength={maxLength}
            inputMode={inputMode}
            autoComplete={autoComplete}
            placeholder={placeholder}
            spellCheck={type === 'text' && !mono ? undefined : false}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            className={cn(inputClass, mono && 'font-mono')}
          />
          {suggestions && (
            <datalist id={listId}>
              {suggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          )}
        </>
      )}
    </Field>
  );
}
