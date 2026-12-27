import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LABEL_MAX } from '@/model/constants';
import { profileDisplayName } from '@/model/profile';
import { useSession } from '@/stores/session';

/**
 * The document's name, editable in place like a document editor's title. Left empty, the document
 * is named after the applicant ("DELA CRUZ, Juan"), which shows as the placeholder.
 */
export function DocTitle() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const setLabel = useSession((s) => s.setLabel);
  const label = profile?.meta.label ?? '';
  const [draft, setDraft] = useState<string | null>(null);
  if (!profile) return null;

  const placeholder = profileDisplayName(
    { ...profile, meta: { ...profile.meta, label: '' } },
    t('file.untitled'),
  );
  const commit = () => {
    if (draft !== null) setLabel(draft);
    setDraft(null);
  };

  return (
    <input
      type="text"
      value={draft ?? label}
      placeholder={placeholder}
      aria-label={t('doc.title')}
      title={t('doc.rename')}
      maxLength={LABEL_MAX}
      spellCheck={false}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') {
          setDraft(null);
          // Let the reset render before leaving the field, so blur does not commit.
          const el = e.currentTarget;
          requestAnimationFrame(() => el.blur());
        }
      }}
      className="hover:border-line focus:border-line-focus placeholder:text-strong w-full max-w-xl min-w-0 truncate rounded-md border border-transparent bg-transparent px-2 py-0.5 text-base font-medium outline-none sm:text-lg"
    />
  );
}
