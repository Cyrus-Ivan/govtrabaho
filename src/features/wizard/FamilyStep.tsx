import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { DateField } from '@/components/form/DateField';
import { FieldSection } from '@/components/form/FieldSection';
import { NotApplicable } from '@/components/form/NotApplicable';
import { RepeatableList } from '@/components/form/RepeatableList';
import { TextField } from '@/components/form/TextField';
import { CHILDREN_ROWS_ON_PAGE, sortChildrenByBirthDate } from '@/forms/family';
import { validateFamily } from '@/forms/validate/family';
import { VERSION_INFO } from '@/forms/versions';
import { newId, type PersonName, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import { useFieldIssues } from './useFieldIssues';

type Family = Profile['family'];

/** Surname, first name, extension, middle name: the order printed on the form. */
function NameFields({
  name,
  onChange,
  withExtension = true,
  firstItem,
}: {
  name: PersonName;
  onChange: (key: keyof PersonName, value: string) => void;
  withExtension?: boolean;
  firstItem?: string;
}) {
  const { t } = useTranslation();
  return (
    <>
      <TextField
        item={firstItem}
        label={t('personal.surname')}
        value={name.surname}
        onChange={(v) => onChange('surname', v)}
        autoComplete="off"
      />
      <TextField
        label={t('personal.firstName')}
        value={name.firstName}
        onChange={(v) => onChange('firstName', v)}
        autoComplete="off"
      />
      {withExtension && (
        <TextField
          label={t('personal.nameExtension')}
          value={name.nameExtension}
          onChange={(v) => onChange('nameExtension', v)}
          autoComplete="off"
        />
      )}
      <TextField
        label={t('personal.middleName')}
        value={name.middleName}
        onChange={(v) => onChange('middleName', v)}
        autoComplete="off"
      />
    </>
  );
}

/** PDS Section II: Family Background (items 22–25). */
export function FamilyStep() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const update = useSession((s) => s.update);
  const issues = useMemo(() => (profile ? validateFamily(profile) : []), [profile]);
  const { bind } = useFieldIssues(issues, 'family.');
  if (!profile) return null;

  const f = profile.family;
  const civilStatus = profile.personal.civilStatus;
  const format = VERSION_INFO[profile.meta.pdsVersion].dateFormat;
  const set = (recipe: (draft: Family) => void) => update((p) => recipe(p.family));
  const spouseEmpty = !f.spouse.name.surname.trim() && !f.spouse.name.firstName.trim();

  return (
    <div className="grid gap-8">
      <FieldSection title={`22. ${t('family.spouseTitle')}`} hint={t('family.nameOrderHint')}>
        {civilStatus === 'single' && !f.spouse.na && spouseEmpty && (
          <p className="text-support text-sm @lg:col-span-2" role="note">
            {t('family.singleTip')}
          </p>
        )}
        {civilStatus === 'married' && f.spouse.na && (
          <p className="text-warning-text text-sm @lg:col-span-2" role="note">
            {t('family.marriedNaWarning')}
          </p>
        )}
        <NotApplicable
          label={t('family.spouseNa')}
          checked={f.spouse.na}
          onChange={(v) => set((d) => void (d.spouse.na = v))}
        >
          <NameFields
            name={f.spouse.name}
            onChange={(k, v) => set((d) => void (d.spouse.name[k] = v))}
          />
          <TextField
            label={t('family.occupation')}
            value={f.spouse.occupation}
            onChange={(v) => set((d) => void (d.spouse.occupation = v))}
          />
          <TextField
            label={t('family.employer')}
            value={f.spouse.employer}
            onChange={(v) => set((d) => void (d.spouse.employer = v))}
          />
          <TextField
            label={t('family.businessAddress')}
            value={f.spouse.businessAddress}
            onChange={(v) => set((d) => void (d.spouse.businessAddress = v))}
          />
          <TextField
            label={t('family.telephone')}
            type="tel"
            inputMode="tel"
            autoComplete="off"
            maxLength={40}
            value={f.spouse.telephone}
            onChange={(v) => set((d) => void (d.spouse.telephone = v))}
            {...bind('spouse.telephone')}
          />
        </NotApplicable>
      </FieldSection>

      <FieldSection title={`23. ${t('family.childrenTitle')}`} hint={t('family.childrenHint')}>
        <NotApplicable
          label={t('family.childrenNa')}
          checked={f.children.na}
          onChange={(v) => set((d) => void (d.children.na = v))}
        >
          <RepeatableList
            items={f.children.items}
            onChange={(items) => set((d) => void (d.children.items = items))}
            create={() => ({ id: newId(), fullName: '', birthDate: '' })}
            title={(_, i) => t('family.child', { n: i + 1 })}
            addLabel={t('family.addChild')}
            emptyText={t('family.noChildrenYet')}
            sort={{ label: t('family.sortChildren'), apply: sortChildrenByBirthDate }}
            pageCapacity={{
              rows: CHILDREN_ROWS_ON_PAGE,
              note: t('family.childrenOverflow', { rows: CHILDREN_ROWS_ON_PAGE }),
            }}
            renderItem={(child, _, setChild) => (
              <>
                <TextField
                  label={t('family.childName')}
                  value={child.fullName}
                  onChange={(v) => setChild({ ...child, fullName: v })}
                  autoComplete="off"
                  {...bind(`children.${child.id}.fullName`)}
                />
                <DateField
                  label={t('personal.birthDate')}
                  hint={t('personal.birthDateHint', { format })}
                  invalidMessage={t('issues.dateInvalid', { format })}
                  value={child.birthDate}
                  onChange={(v) => setChild({ ...child, birthDate: v })}
                  format={format}
                  {...bind(`children.${child.id}.birthDate`)}
                />
              </>
            )}
          />
        </NotApplicable>
      </FieldSection>

      <FieldSection title={`24. ${t('family.fatherTitle')}`}>
        <NameFields name={f.father} onChange={(k, v) => set((d) => void (d.father[k] = v))} />
      </FieldSection>

      <FieldSection title={`25. ${t('family.motherTitle')}`} hint={t('family.motherHint')}>
        <NameFields
          name={f.mother}
          withExtension={false}
          onChange={(k, v) => set((d) => void (d.mother[k] = v))}
        />
      </FieldSection>
    </div>
  );
}
