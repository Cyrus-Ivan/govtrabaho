import { useTranslation } from 'react-i18next';
import { DateField } from '@/components/form/DateField';
import { FieldSection } from '@/components/form/FieldSection';
import { NotApplicable } from '@/components/form/NotApplicable';
import { NumberField } from '@/components/form/NumberField';
import { RepeatableList } from '@/components/form/RepeatableList';
import { TextField } from '@/components/form/TextField';
import {
  emptyLearning,
  LEARNING_ROWS_ON_PAGE,
  LEARNING_TYPES,
  sortNewestFirst,
} from '@/forms/learning';
import { validateLearning } from '@/forms/validate/learning';
import { VERSION_INFO } from '@/forms/versions';
import { newId } from '@/model/profile';
import { useSectionForm } from './useSectionForm';

/** PDS Section VII: Learning and Development (item 30). */
export function LearningStep() {
  const { t } = useTranslation();
  const { profile, update, bind } = useSectionForm(validateLearning, 'learning');
  if (!profile) return null;

  const l = profile.learning;
  const format = VERSION_INFO[profile.meta.pdsVersion].dateFormat;
  const dateHint = t('learning.dateHint', { format });
  const dateInvalid = t('issues.dateInvalid', { format });

  return (
    <div className="grid grid-cols-1 gap-8">
      <FieldSection title={`30. ${t('learning.title')}`} hint={t('learning.intro')}>
        <NotApplicable
          label={t('learning.na')}
          checked={l.na}
          onChange={(na) => update((p) => void (p.learning.na = na))}
        >
          <RepeatableList
            items={l.items}
            onChange={(items) => update((p) => void (p.learning.items = items))}
            create={() => emptyLearning(newId())}
            title={(_, i) => t('learning.entry', { n: i + 1 })}
            addLabel={t(l.items.length ? 'learning.addAnother' : 'learning.add')}
            emptyText={t('learning.empty')}
            sort={{ label: t('learning.sort'), apply: sortNewestFirst }}
            pageCapacity={{
              rows: LEARNING_ROWS_ON_PAGE,
              note: t('learning.overflow', { rows: LEARNING_ROWS_ON_PAGE }),
            }}
            renderItem={(e, _, set) => (
              <>
                <TextField
                  label={t('learning.titleField')}
                  hint={t('learning.titleHint')}
                  className="@lg:col-span-2"
                  value={e.title}
                  onChange={(title) => set({ ...e, title })}
                  {...bind(`${e.id}.title`)}
                />
                <DateField
                  label={t('learning.from')}
                  hint={dateHint}
                  invalidMessage={dateInvalid}
                  format={format}
                  value={e.from}
                  onChange={(from) => set({ ...e, from })}
                  {...bind(`${e.id}.from`)}
                />
                <DateField
                  label={t('learning.to')}
                  hint={dateHint}
                  invalidMessage={dateInvalid}
                  format={format}
                  value={e.to}
                  onChange={(to) => set({ ...e, to })}
                  {...bind(`${e.id}.to`)}
                />
                <NumberField
                  label={t('learning.hours')}
                  hint={t('learning.hoursHint')}
                  invalidMessage={t('issues.numberInvalid', { example: '24' })}
                  value={e.hours}
                  onChange={(hours) => set({ ...e, hours })}
                  {...bind(`${e.id}.hours`)}
                />
                <TextField
                  label={t('learning.type')}
                  hint={t('learning.typeHint')}
                  suggestions={LEARNING_TYPES}
                  value={e.type}
                  onChange={(type) => set({ ...e, type })}
                  {...bind(`${e.id}.type`)}
                />
                <TextField
                  label={t('learning.sponsor')}
                  hint={t('learning.sponsorHint')}
                  className="@lg:col-span-2"
                  value={e.sponsor}
                  onChange={(sponsor) => set({ ...e, sponsor })}
                  {...bind(`${e.id}.sponsor`)}
                />
              </>
            )}
          />
        </NotApplicable>
      </FieldSection>
    </div>
  );
}
