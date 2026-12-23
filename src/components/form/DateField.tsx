import { useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays } from 'lucide-react';
import { autoSlash, formatDate, parseDate, type DateFormat } from '@/lib/dates';
import { Field, inputClass } from './Field';
import { useDraftValue } from './useDraftValue';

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
 * A date typed in the form version's numeric format (dd/mm/yyyy or mm/dd/yyyy), or picked from the
 * browser's own calendar with the button beside it. The typed text is kept while incomplete; the
 * profile only ever receives a real ISO date or ''.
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
  const { t } = useTranslation();
  const picker = useRef<HTMLInputElement>(null);
  const draft = useDraftValue({
    value,
    empty: '',
    format: (iso) => formatDate(iso, format),
    parse: (text) => {
      const iso = parseDate(text, format);
      return iso === null ? { ok: false } : { ok: true, value: iso };
    },
    onChange,
    normalize: autoSlash,
    formatKey: format,
  });

  const openPicker = () => {
    const input = picker.current;
    if (!input) return;
    try {
      input.showPicker();
    } catch {
      // Browsers without showPicker: focusing the date input is the closest they offer.
      input.focus();
    }
  };

  return (
    <Field {...field} error={draft.invalid ? invalidMessage : error}>
      {({ id, describedBy, labelId, invalid }) => (
        <div className="relative flex gap-2">
          <input
            id={id}
            value={draft.text}
            inputMode="numeric"
            autoComplete="off"
            placeholder={format}
            maxLength={10}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            onChange={(e) => draft.change(e.target.value)}
            onBlur={() => {
              draft.blur();
              onBlur?.();
            }}
            className={`${inputClass} min-w-0 flex-1 font-mono`}
          />
          <button
            type="button"
            aria-label={t('form.openCalendar')}
            aria-describedby={labelId}
            title={t('form.openCalendar')}
            onClick={openPicker}
            className="border-line-strong bg-surface text-support hover:bg-hover grid size-12 shrink-0 place-items-center rounded-lg border"
          >
            <CalendarDays className="size-5" aria-hidden />
          </button>
          {/* Only the browser's calendar popup is seen; it opens at this corner, under the button. */}
          <input
            ref={picker}
            type="date"
            tabIndex={-1}
            aria-hidden
            data-testid="date-picker"
            value={value}
            onChange={(e) => {
              draft.change(formatDate(e.target.value, format));
              onBlur?.();
            }}
            className="pointer-events-none absolute right-0 bottom-0 size-px opacity-0"
          />
        </div>
      )}
    </Field>
  );
}
