import { useTranslation } from 'react-i18next';
import { CheckboxField } from '@/components/form/CheckboxField';
import { ChoiceGroup } from '@/components/form/ChoiceGroup';
import { CurrencyField } from '@/components/form/CurrencyField';
import { DateField } from '@/components/form/DateField';
import { FieldSection } from '@/components/form/FieldSection';
import { NotApplicable } from '@/components/form/NotApplicable';
import { RepeatableList } from '@/components/form/RepeatableList';
import { TextField } from '@/components/form/TextField';
import { validateWork } from '@/forms/validate/work';
import { VERSION_INFO } from '@/forms/versions';
import {
  APPOINTMENT_STATUSES,
  WORK_ROWS_ON_PAGE,
  emptyWork,
  hasSalaryColumns,
  sortWorkByDate,
  type WorkEntry,
} from '@/forms/work';
import { newId } from '@/model/profile';
import { useSectionForm } from './useSectionForm';

type TextKey = 'from' | 'to' | 'positionTitle' | 'agency' | 'salaryGradeStep' | 'appointmentStatus';

/** PDS Section V: Work Experience (item 28). */
export function WorkStep() {
  const { t } = useTranslation();
  const { profile, update, bind } = useSectionForm(validateWork, 'work');
  if (!profile) return null;

  const work = profile.work;
  const version = profile.meta.pdsVersion;
  const format = VERSION_INFO[version].dateFormat;
  const salaryColumns = hasSalaryColumns(version);

  const fields = (w: WorkEntry, set: (next: WorkEntry) => void) => {
    const field = (key: TextKey) => ({
      value: w[key],
      onChange: (v: string) => set({ ...w, [key]: v }),
      ...bind(`${w.id}.${key}`),
    });
    const date = {
      format,
      hint: t('work.dateHint', { format }),
      invalidMessage: t('issues.dateInvalid', { format }),
    };
    return (
      <>
        <DateField label={t('work.from')} {...date} {...field('from')} />
        {!w.present && <DateField label={t('work.to')} {...date} {...field('to')} />}
        <CheckboxField
          label={t('work.present')}
          checked={w.present}
          onChange={(present) => set({ ...w, present })}
          className="@lg:col-span-2"
        />
        <TextField
          label={t('work.positionTitle')}
          hint={t('work.positionTitleHint')}
          className="@lg:col-span-2"
          {...field('positionTitle')}
        />
        <TextField
          label={t('work.agency')}
          hint={t('work.agencyHint')}
          className="@lg:col-span-2"
          {...field('agency')}
        />
        {salaryColumns && (
          <>
            <CurrencyField
              label={t('work.monthlySalary')}
              hint={t('work.monthlySalaryHint')}
              invalidMessage={t('issues.amountInvalid')}
              value={w.monthlySalary}
              onChange={(monthlySalary) => set({ ...w, monthlySalary })}
              {...bind(`${w.id}.monthlySalary`)}
            />
            <TextField
              label={t('work.salaryGradeStep')}
              hint={t('work.salaryGradeStepHint')}
              placeholder="00-0"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              mono
              {...field('salaryGradeStep')}
            />
          </>
        )}
        <TextField
          label={t('work.appointmentStatus')}
          hint={t('work.appointmentStatusHint')}
          suggestions={APPOINTMENT_STATUSES}
          autoComplete="off"
          {...field('appointmentStatus')}
        />
        <ChoiceGroup
          legend={t('work.governmentService')}
          options={[
            { value: 'yes', label: t('work.yes') },
            { value: 'no', label: t('work.no') },
          ]}
          value={w.governmentService === null ? null : w.governmentService ? 'yes' : 'no'}
          onChange={(v) => set({ ...w, governmentService: v === 'yes' })}
          {...bind(`${w.id}.governmentService`)}
        />
      </>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-8">
      <FieldSection title={`28. ${t('work.title')}`} hint={t('work.hint')}>
        <NotApplicable
          label={t('work.na')}
          checked={work.na}
          onChange={(v) => update((p) => void (p.work.na = v))}
        >
          {!salaryColumns && (
            <p className="text-support text-sm @lg:col-span-2" role="note">
              {t('work.noSalaryColumns')}
            </p>
          )}
          <RepeatableList
            items={work.items}
            onChange={(items) => update((p) => void (p.work.items = items))}
            create={() => emptyWork(newId())}
            title={(_, i) => t('work.entry', { n: i + 1 })}
            addLabel={t('work.add')}
            emptyText={t('work.empty')}
            sort={{ label: t('work.sort'), apply: sortWorkByDate }}
            pageCapacity={{
              rows: WORK_ROWS_ON_PAGE,
              note: t('work.overflow', { rows: WORK_ROWS_ON_PAGE }),
            }}
            renderItem={(entry, _, set) => fields(entry, set)}
          />
        </NotApplicable>
      </FieldSection>
    </div>
  );
}
