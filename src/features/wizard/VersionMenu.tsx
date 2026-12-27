import { useTranslation } from 'react-i18next';
import { PDS_VERSIONS, type PdsVersionId } from '@/forms/versions';
import { useSession } from '@/stores/session';
import { MenuLabel, MenuRadioGroup, MenuRadioItem } from '@/components/ui/Menu';
import { VersionLabel } from './VersionLabel';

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
        {PDS_VERSIONS.map((id) => (
          <MenuRadioItem key={id} value={id} className="min-h-14 items-start py-2">
            <VersionLabel id={id} />
          </MenuRadioItem>
        ))}
      </MenuRadioGroup>
    </>
  );
}
