import { useTranslation } from 'react-i18next';
import { useSession } from '@/stores/session';
import { ChoiceGroup } from '@/components/form/ChoiceGroup';

/** Whether the open document's PDS prints in capital letters or as typed. */
export function LetterCaseField() {
  const { t } = useTranslation();
  const uppercase = useSession((s) => s.profile?.meta.uppercase);
  const setUppercase = useSession((s) => s.setUppercase);
  return (
    <ChoiceGroup
      legend={t('preview.letterCase')}
      description={t('review.letterCaseHint')}
      options={[
        { value: 'upper', label: t('preview.caseUpper') },
        { value: 'typed', label: t('preview.caseTyped') },
      ]}
      value={uppercase === undefined ? null : uppercase ? 'upper' : 'typed'}
      onChange={(v) => setUppercase(v === 'upper')}
    />
  );
}
