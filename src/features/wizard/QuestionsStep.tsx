import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DateField } from '@/components/form/DateField';
import { FieldSection } from '@/components/form/FieldSection';
import { SelectField } from '@/components/form/SelectField';
import { TextAreaField } from '@/components/form/TextAreaField';
import { TextField } from '@/components/form/TextField';
import { YesNoQuestion } from '@/components/form/YesNoQuestion';
import { COUNTRIES } from '@/forms/countries';
import {
  FOLLOW_UP,
  QUESTION_ITEMS,
  partLetter,
  q34Details,
  q34NeedsDetails,
  type QuestionId,
} from '@/forms/questions';
import { validateQuestions } from '@/forms/validate/questions';
import { VERSION_INFO } from '@/forms/versions';
import type { Profile } from '@/model/profile';
import { useSectionForm } from './useSectionForm';

type Answer = Profile['questions'][QuestionId];

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c, label: c }));

/** Items 34–40: Yes/No questions, one card each, with the follow-up asked for after a Yes. */
export function QuestionsStep() {
  const { t } = useTranslation();
  const { profile, update, bind } = useSectionForm(validateQuestions, 'questions');
  if (!profile) return null;

  const qs = profile.questions;
  const version = profile.meta.pdsVersion;
  const format = VERSION_INFO[version].dateFormat;
  const set = (q: QuestionId, recipe: (draft: Answer) => void) =>
    update((p) => recipe(p.questions[q]));

  const details = (q: QuestionId) => (
    <TextAreaField
      label={t('questions.details')}
      hint={t('questions.detailsHint')}
      value={qs[q].details}
      onChange={(v) => set(q, (d) => void (d.details = v))}
      className="@lg:col-span-2"
      {...bind(`${q}.details`)}
    />
  );

  const followUp = (q: QuestionId): ReactNode => {
    const a = qs[q];
    switch (FOLLOW_UP[q]) {
      case 'details':
        // Item 34's details are one field for a and b, shown after both questions.
        return q === 'q34a' || q === 'q34b' ? null : details(q);
      case 'case':
        return (
          <>
            {details(q)}
            <DateField
              label={t('questions.dateFiled')}
              hint={format}
              invalidMessage={t('issues.dateInvalid', { format })}
              value={a.dateFiled ?? ''}
              onChange={(v) => set(q, (d) => void (d.dateFiled = v))}
              format={format}
              {...bind(`${q}.dateFiled`)}
            />
            <TextField
              label={t('questions.caseStatus')}
              hint={t('questions.caseStatusHint')}
              value={a.caseStatus ?? ''}
              onChange={(v) => set(q, (d) => void (d.caseStatus = v))}
              autoComplete="off"
              {...bind(`${q}.caseStatus`)}
            />
          </>
        );
      case 'country':
        return (
          <SelectField
            label={t('questions.country')}
            placeholder={t('questions.countryChoose')}
            options={COUNTRY_OPTIONS}
            value={a.country ?? ''}
            onChange={(v) => set(q, (d) => void (d.country = v))}
            {...bind(`${q}.country`)}
          />
        );
      case 'specify':
        return (
          <TextField
            label={t('questions.indigenousGroup')}
            hint={t('questions.indigenousGroupHint')}
            value={a.details}
            onChange={(v) => set(q, (d) => void (d.details = v))}
            autoComplete="off"
            {...bind(`${q}.details`)}
          />
        );
      case 'idNumber':
        return (
          <TextField
            label={t('questions.idNumber')}
            value={a.idNumber ?? ''}
            onChange={(v) => set(q, (d) => void (d.idNumber = v))}
            maxLength={60}
            autoComplete="off"
            mono
            {...bind(`${q}.idNumber`)}
          />
        );
    }
  };

  const stem34 = t('questions.stem_34');
  const sectionHint = (item: string): ReactNode => {
    if (item === '34')
      return (
        <>
          <span className="text-strong block font-semibold">{stem34}</span>
          <span className="mt-1 block">{t('questions.stem_34Help')}</span>
        </>
      );
    if (item === '40')
      return t(version === 'pds-2017' ? 'questions.stem_40_2017' : 'questions.stem_40_2026');
    return undefined;
  };

  return (
    <div className="grid grid-cols-1 gap-8">
      <p className="text-support">{t('questions.intro')}</p>
      {QUESTION_ITEMS.map(({ item, parts }) => (
        <FieldSection
          key={item}
          title={`${item}. ${t(`questions.title_${item}`)}`}
          hint={sectionHint(item)}
        >
          {parts.map((q) => {
            const letter = partLetter(q);
            const text = t(`questions.${q}`);
            return (
              <YesNoQuestion
                key={q}
                item={letter && `${letter}.`}
                question={
                  item === '34' ? (
                    <>
                      <span className="sr-only">{stem34} </span>
                      {text}
                    </>
                  ) : (
                    text
                  )
                }
                help={t(`questions.${q}Help`)}
                value={qs[q].answer}
                onChange={(v) => set(q, (d) => void (d.answer = v))}
                className="@lg:col-span-2"
              >
                {followUp(q)}
              </YesNoQuestion>
            );
          })}
          {item === '34' && q34NeedsDetails(qs) && (
            <TextAreaField
              label={t('questions.q34Details')}
              hint={t('questions.q34DetailsHint')}
              value={q34Details(qs)}
              onChange={(v) =>
                update((p) => {
                  p.questions.q34a.details = v;
                  p.questions.q34b.details = v;
                })
              }
              className="@lg:col-span-2"
              {...bind('q34a.details')}
            />
          )}
        </FieldSection>
      ))}
    </div>
  );
}
