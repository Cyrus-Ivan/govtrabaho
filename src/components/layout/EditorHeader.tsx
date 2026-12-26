import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Download, Save } from 'lucide-react';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { LogoMark } from '@/components/ui/Logo';
import { requestSave } from '@/stores/fileUi';
import { openPreview } from '@/stores/previewUi';
import { EditorMenu } from './AppBarMenus';
import { DocTitle } from './DocTitle';
import { FileStatus } from './FileStatus';

/**
 * Editor header, kept to the essentials: the logo (back to all documents) and the document name on
 * the left; whether the latest changes are in a .govtrabaho file, Save (a new .govtrabaho file,
 * optionally encrypted), Export (the full-screen form with print and export), and the menu (File,
 * Version, Settings) on the right. The same at every screen size; on phones the icon-only parts keep
 * their size when the text is enlarged, so all of them stay on the screen.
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
          <LogoMark className="size-[36px] sm:size-10" />
        </Link>
        {!bare && (
          <>
            <div className="flex min-w-0 flex-1 items-center">
              <DocTitle />
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <FileStatus />
              <button
                type="button"
                onClick={() => requestSave()}
                className={buttonClasses(
                  'outline',
                  'sm',
                  'min-h-10 max-sm:size-[40px] max-sm:min-h-0 max-sm:px-0',
                )}
              >
                <Save className="size-4 shrink-0" aria-hidden />
                <span className="max-sm:sr-only">{t('file.saveShort')}</span>
              </button>
              <button
                type="button"
                onClick={() => openPreview()}
                className={buttonClasses(
                  'primary',
                  'sm',
                  'min-h-10 max-sm:size-[40px] max-sm:min-h-0 max-sm:px-0',
                )}
              >
                <Download className="size-4 shrink-0" aria-hidden />
                <span className="max-sm:sr-only">{t('nav.export')}</span>
              </button>
              <EditorMenu />
            </div>
          </>
        )}
      </div>
    </header>
  );
}
