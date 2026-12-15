import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { LogoMark } from '@/components/ui/Logo';
import { EditorOverflowMenu, FileMenu, SettingsTextMenu, VersionTextMenu } from './AppBarMenus';
import { DocTitle } from './DocTitle';
import { FileStatus } from './FileStatus';

/**
 * Editor header, laid out like an online document editor: the logo (back to all documents), the
 * document name with the File, Version and Settings menus under it, and whether the work is in a file.
 *  - < 768px: logo, name, file status, and one overflow menu with File, Version and Settings
 *  - ≥ 768px: File, Version and Settings appear under the name
 */
/** `bare`: no document is open (e.g. not found), so only the logo is shown. */
export function EditorHeader({ bare = false }: { bare?: boolean }) {
  const { t } = useTranslation();
  return (
    <header className="border-line bg-surface sticky top-0 z-30 border-b">
      <div className="flex h-14 items-center gap-2 px-3 sm:h-16 sm:px-4">
        <Link
          to="/pds"
          className="shrink-0 rounded-lg p-0.5"
          aria-label={t('doc.allDocuments')}
          title={t('doc.allDocuments')}
        >
          <LogoMark className="size-9 sm:size-10" />
        </Link>
        {!bare && (
          <>
            <div className="flex min-w-0 flex-1 flex-col">
              <DocTitle />
              <nav aria-label={t('doc.menus')} className="hidden items-center md:flex">
                <FileMenu />
                <VersionTextMenu />
                <SettingsTextMenu />
              </nav>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <FileStatus />
              <div className="md:hidden">
                <EditorOverflowMenu />
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
