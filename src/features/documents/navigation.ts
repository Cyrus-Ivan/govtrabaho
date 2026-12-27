import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { StepId } from '@/features/wizard/steps';
import { loadPrefs, updatePrefs } from '@/lib/prefs';
import { saveNudgeTip } from '@/stores/fileUi';
import { useSession } from '@/stores/session';

/** Go to a document in the editor. The editor loads it from this browser by the id in the URL. */
export function useOpenDocument() {
  const navigate = useNavigate();
  return (docId: string, step: StepId = 'personal') =>
    navigate({ to: '/pds/d/$docId/$step', params: { docId, step } });
}

/**
 * For shared computers: remove the open document, its photo and its signature from this browser
 * and go back to the documents page. Asks first, and says when the latest changes are in no file.
 */
export function useEraseDocument() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return async () => {
    const { profile, fileDirty, reset } = useSession.getState();
    if (!profile) return;
    const question = fileDirty ? t('doc.eraseConfirmUnsaved') : t('doc.eraseConfirm');
    if (!globalThis.confirm(question)) return;
    const { deleteProfile } = await import('@/lib/profiles');
    // Closed first, so a pending autosave cannot write it back.
    reset();
    await deleteProfile(profile.id);
    const prefs = loadPrefs();
    updatePrefs({
      lastProfileId: prefs.lastProfileId === profile.id ? null : prefs.lastProfileId,
      dismissedTips: prefs.dismissedTips.filter((tip) => tip !== saveNudgeTip(profile.id)),
    });
    await navigate({ to: '/pds', replace: true });
  };
}
