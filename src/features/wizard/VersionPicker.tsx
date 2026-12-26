import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { PDS_VERSIONS } from '@/forms/versions';
import { cn } from '@/lib/cn';
import { useSession } from '@/stores/session';
import { VersionLabel } from './VersionLabel';

/** The open document's PDS version as large tiles. Switching never loses answers. */
export function VersionPicker() {
  const { t } = useTranslation();
  const name = useId();
  const version = useSession((s) => s.profile?.meta.pdsVersion);
  const setVersion = useSession((s) => s.setPdsVersion);
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{t('settings.formVersion')}</legend>
      <div className="grid grid-cols-1 gap-2">
        {PDS_VERSIONS.map((id) => (
          <label
            key={id}
            className={cn(
              'flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2',
              'has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2',
              version === id
                ? 'border-line-brand bg-brand-weak'
                : 'border-line-strong hover:bg-hover',
            )}
          >
            <input
              type="radio"
              name={name}
              checked={version === id}
              onChange={() => setVersion(id)}
              className="size-5 shrink-0 accent-[var(--color-kapwa-brand-600)] focus-visible:outline-none"
            />
            <VersionLabel id={id} hint />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
