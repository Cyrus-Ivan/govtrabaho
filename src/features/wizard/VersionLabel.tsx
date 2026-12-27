import { useTranslation } from 'react-i18next';
import { VERSION_INFO, type PdsVersionId } from '@/forms/versions';

const statusTone = {
  current:
    'bg-kapwa-green-50 text-kapwa-green-700 dark:bg-kapwa-green-950 dark:text-kapwa-green-300',
  transition: 'bg-warning-weak text-warning-text',
  superseded: 'bg-hover text-support',
} as const;

const HINT = {
  'pds-2026': 'version.hint_2026',
  'pds-2025': 'version.hint_2025',
  'pds-2017': 'version.hint_2017',
} as const satisfies Record<PdsVersionId, string>;

/** A PDS version's name and status, with what it is based on or (`hint`) when to choose it. */
export function VersionLabel({ id, hint = false }: { id: PdsVersionId; hint?: boolean }) {
  const { t } = useTranslation();
  const v = VERSION_INFO[id];
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="flex flex-wrap items-center gap-2 font-semibold">
        {v.title.replace('CS Form No. 212, ', '')}
        <span
          className={`rounded px-1.5 py-0.5 text-[0.7rem] font-semibold ${statusTone[v.status]}`}
        >
          {t(`version.${v.status}`)}
        </span>
      </span>
      <span className="text-support text-xs font-normal">{hint ? t(HINT[id]) : v.legalBasis}</span>
    </span>
  );
}
