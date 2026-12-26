import { useTranslation } from 'react-i18next';
import { DateField } from '@/components/form/DateField';
import { FieldSection } from '@/components/form/FieldSection';
import { NotApplicable } from '@/components/form/NotApplicable';
import { NumberField } from '@/components/form/NumberField';
import { RepeatableList } from '@/components/form/RepeatableList';
import { TextField } from '@/components/form/TextField';
import { validateVoluntary } from '@/forms/validate/voluntary';
import { VERSION_INFO } from '@/forms/versions';
import { emptyVoluntary, VOLUNTARY_ROWS_ON_PAGE } from '@/forms/voluntary';
import { newId } from '@/model/profile';
import { useSectionForm } from './useSectionForm';

/** PDS Section VI: Voluntary Work (item 29). */
export function VoluntaryStep() {
  const { t } = useTranslation();
  const { profile, update, bind } = useSectionForm(validateVoluntary, 'voluntary');
  if (!profile) return null;

  const v = profile.voluntary;
  const format = VERSION_INFO[profile.meta.pdsVersion].dateFormat;
  const dateHint = t('voluntary.dateHint', { format });
  const dateInvalid = t('issues.dateInvalid', { format });

  return (
    <div className="grid grid-cols-1 gap-8">
      <FieldSection title={`29. ${t('voluntary.title')}`} hint={t('voluntary.intro')}>
        <NotApplicable
          label={t('voluntary.na')}
          checked={v.na}
          onChange={(na) => update((p) => void (p.voluntary.na = na))}
        >
          <RepeatableList
            items={v.items}
            onChange={(items) => update((p) => void (p.voluntary.items = items))}
            create={() => emptyVoluntary(newId())}
            title={(_, i) => t('voluntary.entry', { n: i + 1 })}
            addLabel={t(v.items.length ? 'voluntary.addAnother' : 'voluntary.add')}
            emptyText={t('voluntary.empty')}
            pageCapacity={{
              rows: VOLUNTARY_ROWS_ON_PAGE,
              note: t('voluntary.overflow', { rows: VOLUNTARY_ROWS_ON_PAGE }),
            }}
            renderItem={(e, _, set) => (
              <>
                <TextField
                  label={t('voluntary.organization')}
                  hint={t('voluntary.organizationHint')}
                  className="@lg:col-span-2"
                  value={e.organization}
                  onChange={(organization) => set({ ...e, organization })}
                  {...bind(`${e.id}.organization`)}
                />
                <DateField
                  label={t('voluntary.from')}
                  hint={dateHint}
                  invalidMessage={dateInvalid}
                  format={format}
                  value={e.from}
                  onChange={(from) => set({ ...e, from })}
                  {...bind(`${e.id}.from`)}
                />
                <DateField
                  label={t('voluntary.to')}
                  hint={dateHint}
                  invalidMessage={dateInvalid}
                  format={format}
                  value={e.to}
                  onChange={(to) => set({ ...e, to })}
                  {...bind(`${e.id}.to`)}
                />
                <NumberField
                  label={t('voluntary.hours')}
                  hint={t('voluntary.hoursHint')}
                  invalidMessage={t('issues.numberInvalid', { example: '40' })}
                  value={e.hours}
                  onChange={(hours) => set({ ...e, hours })}
                  {...bind(`${e.id}.hours`)}
                />
                <TextField
                  label={t('voluntary.position')}
                  hint={t('voluntary.positionHint')}
                  value={e.position}
                  onChange={(position) => set({ ...e, position })}
                  {...bind(`${e.id}.position`)}
                />
              </>
            )}
          />
        </NotApplicable>
      </FieldSection>
    </div>
  );
}
