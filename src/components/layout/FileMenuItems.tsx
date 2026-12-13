import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from '@tanstack/react-router';
import { Download, FilePlus2, FileText, FolderOpen, Save, SaveAll } from 'lucide-react';
import { MenuItem, MenuLabel, MenuSeparator } from '@/components/ui/Menu';
import { profileDisplayName, type Profile } from '@/model/profile';
import { requestOpen, requestSave } from '@/stores/fileUi';
import { useSession } from '@/stores/session';

const mod =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';

/** File menu entries (plan FR-7.1). Export arrives in Phases 4–5. */
export function FileMenuItems() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const startNew = useSession((s) => s.startNew);
  const switchProfile = useSession((s) => s.switchProfile);
  const current = useSession((s) => s.profile);
  const [recent, setRecent] = useState<Profile[]>([]);

  useEffect(() => {
    let alive = true;
    void import('@/lib/profiles')
      .then((m) => m.listProfiles())
      .then((list) => alive && setRecent(list.slice(0, 5)));
    return () => {
      alive = false;
    };
  }, []);

  const date = new Intl.DateTimeFormat(i18n.language === 'fil' ? 'fil-PH' : 'en-PH', {
    dateStyle: 'medium',
  });
  const goToWizard = () => navigate({ to: '/pds/$step', params: { step: 'personal' } });

  return (
    <>
      <MenuItem
        icon={<FilePlus2 />}
        onSelect={async () => {
          await startNew();
          await goToWizard();
        }}
      >
        {t('file.new')}
      </MenuItem>
      <MenuItem icon={<FolderOpen />} hint={`${mod}O`} onSelect={() => requestOpen()}>
        {t('file.open')}
      </MenuItem>
      <MenuItem
        icon={<Save />}
        hint={`${mod}S`}
        disabled={!current}
        onSelect={() => requestSave('save')}
      >
        {t('file.save')}
      </MenuItem>
      <MenuItem
        icon={<SaveAll />}
        hint={`${mod}⇧S`}
        disabled={!current}
        onSelect={() => requestSave('saveAs')}
      >
        {t('file.saveAs')}
      </MenuItem>
      <MenuItem icon={<Download />} disabled hint={t('file.comingSoon')}>
        {t('file.export')}
      </MenuItem>
      {recent.length > 0 && (
        <>
          <MenuSeparator />
          <MenuLabel>{t('file.recent')}</MenuLabel>
          {recent.map((p) => (
            <MenuItem
              key={p.id}
              icon={<FileText />}
              hint={date.format(new Date(p.meta.updatedAt))}
              className={p.id === current?.id ? 'font-semibold' : undefined}
              onSelect={async () => {
                if (p.id !== current?.id && (await switchProfile(p.id))) await goToWizard();
              }}
            >
              <span className="block max-w-44 truncate">
                {profileDisplayName(p, t('file.untitled'))}
              </span>
            </MenuItem>
          ))}
        </>
      )}
    </>
  );
}
