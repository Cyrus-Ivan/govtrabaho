import { useTranslation } from 'react-i18next';
import { DateField } from '@/components/form/DateField';
import { FieldSection } from '@/components/form/FieldSection';
import { NotApplicable } from '@/components/form/NotApplicable';
import { RepeatableList } from '@/components/form/RepeatableList';
import { TextField } from '@/components/form/TextField';
import {
  ELIGIBILITY_ROWS_ON_PAGE,
  ELIGIBILITY_SUGGESTIONS,
  emptyEligibility,
  type EligibilityEntry,
} from '@/forms/eligibility';
import { validateEligibility } from '@/forms/validate/eligibility';
import { VERSION_INFO } from '@/forms/versions';
import { newId } from '@/model/profile';
import { useSectionForm } from './useSectionForm';

/** PDS Section IV: Civil Service Eligibility (item 27). */
export function EligibilityStep() {
  const { t } = useTranslation();
  const { profile, update, bind } = useSectionForm(validateEligibility, 'eligibility');
  if (!profile) return null;

  const el = profile.eligibility;
  const version = profile.meta.pdsVersion;
  const format = VERSION_INFO[version].dateFormat;

  const fields = (e: EligibilityEntry, set: (next: EligibilityEntry) => void) => {
    const field = (key: Exclude<keyof EligibilityEntry, 'id'>) => ({
      value: e[key],
      onChange: (v: string) => set({ ...e, [key]: v }),
      ...bind(`${e.id}.${key}`),
    });
    const date = {
      format,
      hint: t('eligibility.dateHint', { format }),
      invalidMessage: t('issues.dateInvalid', { format }),
    };
    return (
      <>
        <TextField
          label={t('eligibility.name')}
          hint={t('eligibility.nameHint')}
          suggestions={ELIGIBILITY_SUGGESTIONS}
          autoComplete="off"
          className="@lg:col-span-2"
          {...field('name')}
        />
        <TextField
          label={t('eligibility.rating')}
          hint={t('eligibility.ratingHint')}
          inputMode="decimal"
          autoComplete="off"
          maxLength={20}
          {...field('rating')}
        />
        <DateField label={t('eligibility.examDate')} {...date} {...field('examDate')} />
        <TextField
          label={t('eligibility.examPlace')}
          hint={t('eligibility.examPlaceHint')}
          className="@lg:col-span-2"
          {...field('examPlace')}
        />
        <TextField
          label={t('eligibility.licenseNumber')}
          hint={t('eligibility.licenseHint')}
          autoComplete="off"
          maxLength={60}
          mono
          {...field('licenseNumber')}
        />
        <DateField
          label={t(
            version === 'pds-2017' ? 'eligibility.validUntil_2017' : 'eligibility.validUntil',
          )}
          {...date}
          {...field('validUntil')}
        />
      </>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-8">
      <FieldSection title={`27. ${t('eligibility.title')}`} hint={t('eligibility.hint')}>
        <NotApplicable
          label={t('eligibility.na')}
          checked={el.na}
          onChange={(v) => update((p) => void (p.eligibility.na = v))}
        >
          <RepeatableList
            items={el.items}
            onChange={(items) => update((p) => void (p.eligibility.items = items))}
            create={() => emptyEligibility(newId())}
            title={(_, i) => t('eligibility.entry', { n: i + 1 })}
            addLabel={t('eligibility.add')}
            emptyText={t('eligibility.empty')}
            pageCapacity={{
              rows: ELIGIBILITY_ROWS_ON_PAGE,
              note: t('eligibility.overflow', { rows: ELIGIBILITY_ROWS_ON_PAGE }),
            }}
            renderItem={(entry, _, set) => fields(entry, set)}
          />
        </NotApplicable>
      </FieldSection>
    </div>
  );
}
