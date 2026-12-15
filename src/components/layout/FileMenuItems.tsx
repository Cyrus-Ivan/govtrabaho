import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@tanstack/react-router';
import {
  Copy,
  Download,
  FilePlus2,
  FileText,
  FolderOpen,
  LayoutGrid,
  Save,
  SaveAll,
} from 'lucide-react';
import { MenuItem, MenuLabel, MenuLinkItem, MenuSeparator } from '@/components/ui/Menu';
import { profileDisplayName, type Profile } from '@/model/profile';
import { useOpenDocument } from '@/features/documents/navigation';
import { requestOpen, requestSave } from '@/stores/fileUi';
import { openPreview } from '@/stores/previewUi';
import { useSession } from '@/stores/session';

const mod =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';

/** File menu entries (plan FR-7.1). */
export function FileMenuItems() {
  const { t, i18n } = useTranslation();
  const openDocument = useOpenDocument();
  const startNew = useSession((s) => s.startNew);
  const flush = useSession((s) => s.flush);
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

  const makeCopy = async () => {
    if (!current) return;
    await flush();
    const { duplicateProfile } = await import('@/lib/profiles');
    const name = profileDisplayName(current, t('file.untitled'));
    const copy = await duplicateProfile(current.id, t('doc.copyOf', { name }));
    if (copy) await openDocument(copy.id);
  };

  return (
    <>
      <MenuItem
        icon={<FilePlus2 />}
        onSelect={async () => {
          const profile = await startNew();
          await openDocument(profile.id);
        }}
      >
        {t('file.new')}
      </MenuItem>
      <MenuItem icon={<FolderOpen />} hint={`${mod}O`} onSelect={() => requestOpen()}>
        {t('file.open')}
      </MenuItem>
      <MenuItem icon={<Copy />} disabled={!current} onSelect={() => void makeCopy()}>
        {t('doc.makeCopy')}
      </MenuItem>
      <MenuSeparator />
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
      {/* Print and export live in the full-screen preview. */}
      <MenuItem icon={<Download />} disabled={!current} onSelect={() => openPreview()}>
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
              onSelect={() => {
                if (p.id !== current?.id) void openDocument(p.id);
              }}
            >
              <span className="block max-w-44 truncate">
                {profileDisplayName(p, t('file.untitled'))}
              </span>
            </MenuItem>
          ))}
        </>
      )}
      <MenuSeparator />
      <MenuLinkItem>
        <Link to="/pds">
          <span className="text-support [&>svg]:size-4">
            <LayoutGrid aria-hidden />
          </span>
          {t('doc.allDocuments')}
        </Link>
      </MenuLinkItem>
    </>
  );
}
