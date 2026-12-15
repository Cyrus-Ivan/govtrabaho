import { useTranslation } from 'react-i18next';
import { useSession } from '@/stores/session';

export type FileStateKind = 'unsaved' | 'saved' | 'changed';

/**
 * Where the document stands against its .govtrabaho backup. The copy in this browser is the one
 * being worked on (saved automatically); a file is a backup, or a way to move to another device.
 *  - unsaved: never saved to (or opened from) a file
 *  - saved: the last file has everything
 *  - changed: edits were made after the last file; saving a new file is suggested
 */
export function useFileState(): { kind: FileStateKind; label: string; hint: string } | null {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const file = useSession((s) => s.file);
  const fileDirty = useSession((s) => s.fileDirty);
  if (!profile) return null;
  const kind: FileStateKind = !file ? 'unsaved' : fileDirty ? 'changed' : 'saved';
  return {
    kind,
    label: t(`file.state_${kind}`),
    hint: t(`file.state_${kind}_hint`, { name: file?.name ?? '' }),
  };
}
