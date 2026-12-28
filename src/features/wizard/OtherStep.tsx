import { useTranslation } from 'react-i18next';
import { FieldSection } from '@/components/form/FieldSection';
import { NotApplicable } from '@/components/form/NotApplicable';
import { StringList } from '@/components/form/StringList';
import { TextField } from '@/components/form/TextField';
import { OTHER_ITEM, OTHER_LISTS, OTHER_ROWS_ON_PAGE } from '@/forms/other';
import { validateOther } from '@/forms/validate/other';
import { useSectionForm } from './useSectionForm';

/** PDS Section VIII: Other Information (items 31–33), three short lists. */
export function OtherStep() {
  const { t } = useTranslation();
  const { profile, update, bind } = useSectionForm(validateOther, 'other');
  if (!profile) return null;

  return (
    <div className="grid grid-cols-1 gap-8">
      <p className="text-support text-sm">{t('other.intro')}</p>
      {OTHER_LISTS.map((list) => {
        const values = profile.other[list];
        return (
          <FieldSection
            key={list}
            title={`${OTHER_ITEM[list]}. ${t(`other.${list}`)}`}
            hint={t(`other.${list}Hint`)}
          >
            <NotApplicable
              label={t(`other.${list}Na`)}
              checked={profile.other.na[list]}
              onChange={(na) => update((p) => void (p.other.na[list] = na))}
            >
              <StringList
                values={values}
                onChange={(next) => update((p) => void (p.other[list] = next))}
                title={(_, i) => t(`other.${list}Item`, { n: i + 1 })}
                addLabel={t(`other.${list}Add`)}
                emptyText={t(`other.${list}Empty`)}
                pageCapacity={{
                  rows: OTHER_ROWS_ON_PAGE,
                  note: t('other.overflow', { rows: OTHER_ROWS_ON_PAGE }),
                }}
                renderItem={(text, i, set) => (
                  <TextField
                    label={t(`other.${list}Item`, { n: i + 1 })}
                    className="@lg:col-span-2"
                    value={text}
                    onChange={set}
                    {...bind(`${list}.${i}`)}
                  />
                )}
              />
            </NotApplicable>
          </FieldSection>
        );
      })}
    </div>
  );
}
