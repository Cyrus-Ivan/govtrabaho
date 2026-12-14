import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FieldSection } from '@/components/form/FieldSection';
import { RepeatableList } from '@/components/form/RepeatableList';
import { TextField } from '@/components/form/TextField';
import { YearField } from '@/components/form/YearField';
import {
  COURSE_SUGGESTIONS,
  EDUCATION_LEVELS,
  REQUIRED_LEVELS,
  emptyEducation,
  entriesOf,
  withLevel,
  type EducationLevel,
} from '@/forms/education';
import { validateEducation } from '@/forms/validate/education';
import { newId, type EducationEntry } from '@/model/profile';
import { useSession } from '@/stores/session';
import { useFieldIssues } from './useFieldIssues';

/** PDS Section III: Educational Background (item 26), one group per level. */
export function EducationStep() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const update = useSession((s) => s.update);
  const issues = useMemo(() => (profile ? validateEducation(profile) : []), [profile]);
  const { bind } = useFieldIssues(issues, 'education.');
  if (!profile) return null;

  const setLevel = (level: EducationLevel) => (entries: EducationEntry[]) =>
    update((p) => void (p.education = withLevel(p.education, level, entries)));

  const fields = (e: EducationEntry, set: (next: EducationEntry) => void) => {
    const field = <K extends keyof EducationEntry>(key: K) => ({
      value: e[key] as string,
      onChange: (v: string) => set({ ...e, [key]: v }),
      ...bind(`${e.id}.${key}`),
    });
    const yearInvalid = t('issues.yearInvalid');
    return (
      <>
        <TextField
          label={t('education.school')}
          hint={t('education.schoolHint')}
          className="@lg:col-span-2"
          {...field('school')}
        />
        <TextField
          label={t('education.degree')}
          hint={t(`education.degreeHint_${e.level}`)}
          suggestions={COURSE_SUGGESTIONS[e.level]}
          className="@lg:col-span-2"
          {...field('degree')}
        />
        <YearField
          label={t('education.fromYear')}
          invalidMessage={yearInvalid}
          {...field('fromYear')}
        />
        <YearField
          label={t('education.toYear')}
          invalidMessage={yearInvalid}
          {...field('toYear')}
        />
        <YearField
          label={t('education.yearGraduated')}
          hint={t('education.yearGraduatedHint')}
          invalidMessage={yearInvalid}
          {...field('yearGraduated')}
        />
        <TextField
          label={t('education.highestLevelUnits')}
          hint={t('education.highestLevelUnitsHint')}
          {...field('highestLevelUnits')}
        />
        <TextField
          label={t('education.honors')}
          hint={t('education.honorsHint')}
          className="@lg:col-span-2"
          {...field('honors')}
        />
      </>
    );
  };

  return (
    <div className="grid gap-8">
      <p className="text-support text-sm">{t('education.intro')}</p>
      {EDUCATION_LEVELS.map((level) => {
        const entries = entriesOf(profile.education, level);
        const required = REQUIRED_LEVELS.includes(level);
        return (
          <FieldSection
            key={level}
            title={t(`education.level_${level}`)}
            hint={required ? undefined : t('education.optionalLevelHint')}
          >
            <RepeatableList
              items={entries}
              onChange={setLevel(level)}
              create={() => emptyEducation(newId(), level)}
              title={(_, i) => t('education.schoolN', { n: i + 1 })}
              addLabel={t(entries.length ? 'education.addAnother' : 'education.add', {
                level: t(`education.level_${level}`).toLowerCase(),
              })}
              emptyText={t(required ? 'education.emptyRequired' : 'education.emptyOptional')}
              pageCapacity={{ rows: 1, note: t('education.overflow') }}
              renderItem={(entry, _, set) => fields(entry, set)}
            />
          </FieldSection>
        );
      })}
    </div>
  );
}
