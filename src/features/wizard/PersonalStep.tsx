import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useSession } from '@/stores/session';
import type { PersonName } from '@/model/profile';
import { TEXT_MAX } from '@/model/constants';

function TextField({
  label,
  value,
  onChange,
  autoComplete,
  className,
  maxLength = TEXT_MAX,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  className?: string;
  /** Must not exceed the schema limit for the field. */
  maxLength?: number;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        value={value}
        autoComplete={autoComplete}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="border-line-strong bg-surface text-strong placeholder:text-disabled focus-visible:border-line-focus min-h-12 w-full rounded-lg border px-3"
      />
    </div>
  );
}

/**
 * Starter for section I (full section arrives in Phase 3). It proves the
 * profile → autosave → IndexedDB loop works end to end.
 */
export function PersonalStep() {
  const { t } = useTranslation();
  const name = useSession((s) => s.profile?.personal.name);
  const update = useSession((s) => s.update);
  if (!name) return null;

  const set = (key: keyof PersonName) => (value: string) =>
    update((p) => {
      p.personal.name[key] = value;
    });

  return (
    <fieldset className="@container grid gap-4">
      <legend className="text-support mb-2 text-sm">{t('personal.nameHint')}</legend>
      <div className="grid gap-4 @lg:grid-cols-2">
        <TextField
          label={t('personal.surname')}
          value={name.surname}
          onChange={set('surname')}
          autoComplete="family-name"
        />
        <TextField
          label={t('personal.firstName')}
          value={name.firstName}
          onChange={set('firstName')}
          autoComplete="given-name"
        />
        <TextField
          label={t('personal.middleName')}
          value={name.middleName}
          onChange={set('middleName')}
          autoComplete="additional-name"
        />
        <TextField
          label={t('personal.nameExtension')}
          value={name.nameExtension}
          onChange={set('nameExtension')}
          autoComplete="honorific-suffix"
        />
      </div>
    </fieldset>
  );
}
