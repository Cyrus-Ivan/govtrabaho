import { useTranslation } from 'react-i18next';
import { useNavigate } from '@tanstack/react-router';
import { Download, FilePlus2, FolderOpen, Save, SaveAll } from 'lucide-react';
import { MenuItem } from '@/components/ui/Menu';
import { useSession } from '@/stores/session';

const mod =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';

/** File menu entries (plan FR-7.1). Open/Save arrive in Phase 2, Export in Phases 4–5. */
export function FileMenuItems() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const startNew = useSession((s) => s.startNew);
  const soon = t('file.comingSoon');

  return (
    <>
      <MenuItem
        icon={<FilePlus2 />}
        onSelect={async () => {
          await startNew();
          await navigate({ to: '/pds/$step', params: { step: 'personal' } });
        }}
      >
        {t('file.new')}
      </MenuItem>
      <MenuItem icon={<FolderOpen />} disabled hint={soon}>
        {t('file.open')}
      </MenuItem>
      <MenuItem icon={<Save />} disabled hint={`${mod}S`}>
        {t('file.save')}
      </MenuItem>
      <MenuItem icon={<SaveAll />} disabled hint={soon}>
        {t('file.saveAs')}
      </MenuItem>
      <MenuItem icon={<Download />} disabled hint={soon}>
        {t('file.export')}
      </MenuItem>
    </>
  );
}
