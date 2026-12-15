import { useTranslation } from 'react-i18next';
import { PDS_VERSIONS, VERSION_INFO, type PdsVersionId } from '@/forms/versions';
import { useSession } from '@/stores/session';
import { MenuLabel, MenuRadioGroup, MenuRadioItem } from '@/components/ui/Menu';

const statusTone = {
  current:
    'bg-kapwa-green-50 text-kapwa-green-700 dark:bg-kapwa-green-950 dark:text-kapwa-green-300',
  transition: 'bg-warning-weak text-warning-text',
  superseded: 'bg-hover text-support',
} as const;

/**
 * PDS version choices, shared by the header's Version menu and the phone overflow menu.
 * Switching never loses data (plan FR-2.2).
 */
export function VersionItems({ showLabel = true }: { showLabel?: boolean }) {
  const { t } = useTranslation();
  const version = useSession((s) => s.profile?.meta.pdsVersion);
  const setVersion = useSession((s) => s.setPdsVersion);
  if (!version) return null;

  return (
    <>
      {showLabel && <MenuLabel>{t('settings.formVersion')}</MenuLabel>}
      <MenuRadioGroup value={version} onValueChange={(v) => setVersion(v as PdsVersionId)}>
        {PDS_VERSIONS.map((id) => {
          const v = VERSION_INFO[id];
          return (
            <MenuRadioItem key={id} value={id} className="min-h-14 items-start py-2">
              <span className="flex flex-col gap-0.5">
                <span className="flex items-center gap-2 font-semibold">
                  {v.title.replace('CS Form No. 212, ', '')}
                  <span
                    className={`rounded px-1.5 py-0.5 text-[0.7rem] font-semibold ${statusTone[v.status]}`}
                  >
                    {t(`version.${v.status}`)}
                  </span>
                </span>
                <span className="text-support text-xs">{v.legalBasis}</span>
              </span>
            </MenuRadioItem>
          );
        })}
      </MenuRadioGroup>
    </>
  );
}
