import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckboxField } from '@/components/form/CheckboxField';
import { ChoiceGroup } from '@/components/form/ChoiceGroup';
import { DateField } from '@/components/form/DateField';
import { FieldSection } from '@/components/form/FieldSection';
import { NumberField } from '@/components/form/NumberField';
import { SelectField } from '@/components/form/SelectField';
import { TextField } from '@/components/form/TextField';
import { COUNTRIES } from '@/forms/countries';
import { BLOOD_TYPES, bloodTypeLabel, personalIdFields, sexLabelKey } from '@/forms/personal';
import { validatePersonal } from '@/forms/validate/personal';
import { VERSION_INFO } from '@/forms/versions';
import type { Address, Profile } from '@/model/profile';
import { useSession } from '@/stores/session';

type Personal = Profile['personal'];

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c, label: c }));
const BLOOD_OPTIONS = BLOOD_TYPES.map((b) => ({ value: b, label: bloodTypeLabel(b) }));
const ADDRESS_PARTS = [
  { key: 'houseBlockLot', autoComplete: 'address-line1' },
  { key: 'street', autoComplete: 'address-line2' },
  { key: 'subdivision', autoComplete: 'address-level4' },
  { key: 'barangay', autoComplete: 'address-level3' },
  { key: 'cityMunicipality', autoComplete: 'address-level2' },
  { key: 'province', autoComplete: 'address-level1' },
] as const satisfies ReadonlyArray<{ key: keyof Address; autoComplete: string }>;

/** PDS Section I: Personal Information (items 1–21). */
export function PersonalStep() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const update = useSession((s) => s.update);

  const issues = useMemo(() => (profile ? validatePersonal(profile) : []), [profile]);
  // Problems already in saved data show right away; new ones appear once the field is left.
  const [touched, setTouched] = useState<ReadonlySet<string>>(
    () => new Set(issues.map((i) => i.path)),
  );
  if (!profile) return null;

  const x = profile.personal;
  const version = profile.meta.pdsVersion;
  const format = VERSION_INFO[version].dateFormat;
  const is2017 = version === 'pds-2017';

  const set = (recipe: (draft: Personal) => void) => update((p) => recipe(p.personal));
  const touch = (path: string) => () =>
    setTouched((prev) => (prev.has(path) ? prev : new Set(prev).add(path)));
  const errorFor = (path: string) => {
    const issue = issues.find((i) => i.path === `personal.${path}`);
    return issue && touched.has(issue.path) ? t(`issues.${issue.code}`) : undefined;
  };
  /** Props shared by every field bound to `personal.<path>`. */
  const bind = (path: string) => ({ error: errorFor(path), onBlur: touch(`personal.${path}`) });

  const addressFields = (key: 'residentialAddress' | 'permanentAddress') => (
    <>
      {ADDRESS_PARTS.map((part) => (
        <TextField
          key={part.key}
          label={t(`personal.${part.key}`)}
          value={x[key][part.key]}
          onChange={(v) => set((d) => void (d[key][part.key] = v))}
          autoComplete={part.autoComplete}
        />
      ))}
      <TextField
        label={t('personal.zipCode')}
        value={x[key].zipCode}
        onChange={(v) => set((d) => void (d[key].zipCode = v))}
        maxLength={10}
        inputMode="numeric"
        autoComplete="postal-code"
        mono
        {...bind(`${key}.zipCode`)}
      />
    </>
  );

  return (
    <div className="grid gap-8">
      <FieldSection title={t('personal.nameTitle')} hint={t('personal.nameHint')}>
        <TextField
          item={is2017 ? '2.' : '1.'}
          label={t('personal.surname')}
          value={x.name.surname}
          onChange={(v) => set((d) => void (d.name.surname = v))}
          autoComplete="family-name"
        />
        <TextField
          item={is2017 ? undefined : '2.'}
          label={t('personal.firstName')}
          value={x.name.firstName}
          onChange={(v) => set((d) => void (d.name.firstName = v))}
          autoComplete="given-name"
        />
        <TextField
          label={t('personal.nameExtension')}
          value={x.name.nameExtension}
          onChange={(v) => set((d) => void (d.name.nameExtension = v))}
          autoComplete="honorific-suffix"
        />
        <TextField
          label={t('personal.middleName')}
          value={x.name.middleName}
          onChange={(v) => set((d) => void (d.name.middleName = v))}
          autoComplete="additional-name"
        />
      </FieldSection>

      <FieldSection title={t('personal.birthTitle')}>
        <DateField
          item="3."
          label={t('personal.birthDate')}
          hint={t('personal.birthDateHint', { format })}
          invalidMessage={t('issues.dateInvalid', { format })}
          value={x.birthDate}
          onChange={(v) => set((d) => void (d.birthDate = v))}
          format={format}
          {...bind('birthDate')}
        />
        <TextField
          item="4."
          label={t('personal.birthPlace')}
          hint={t('personal.birthPlaceHint')}
          value={x.birthPlace}
          onChange={(v) => set((d) => void (d.birthPlace = v))}
        />
        <ChoiceGroup
          item="5."
          legend={t(sexLabelKey(version))}
          options={[
            { value: 'female', label: t('personal.female') },
            { value: 'male', label: t('personal.male') },
          ]}
          value={x.sexAtBirth}
          onChange={(v) => set((d) => void (d.sexAtBirth = v))}
          className="@lg:col-span-2"
        />
        <ChoiceGroup
          item="6."
          legend={t('personal.civilStatus')}
          columns={3}
          options={[
            { value: 'single', label: t('personal.single') },
            { value: 'married', label: t('personal.married') },
            { value: 'widowed', label: t('personal.widowed') },
            { value: 'separated', label: t('personal.separated') },
            { value: 'other', label: t('personal.otherStatus') },
          ]}
          value={x.civilStatus}
          onChange={(v) => set((d) => void (d.civilStatus = v))}
          className="@lg:col-span-2"
        />
        {x.civilStatus === 'other' && (
          <TextField
            label={t('personal.civilStatusOther')}
            value={x.civilStatusOther}
            onChange={(v) => set((d) => void (d.civilStatusOther = v))}
            {...bind('civilStatusOther')}
          />
        )}
      </FieldSection>

      <FieldSection title={t('personal.physicalTitle')}>
        <NumberField
          item="7."
          label={t('personal.height')}
          hint={t('personal.heightHint')}
          invalidMessage={t('issues.numberInvalid', { example: '1.65' })}
          unit="m"
          value={x.heightM}
          onChange={(v) => set((d) => void (d.heightM = v))}
          {...bind('heightM')}
        />
        <NumberField
          item="8."
          label={t('personal.weight')}
          hint={t('personal.weightHint')}
          invalidMessage={t('issues.numberInvalid', { example: '58' })}
          unit="kg"
          value={x.weightKg}
          onChange={(v) => set((d) => void (d.weightKg = v))}
          {...bind('weightKg')}
        />
        <SelectField
          item="9."
          label={t('personal.bloodType')}
          placeholder={t('personal.bloodTypeChoose')}
          options={BLOOD_OPTIONS}
          value={x.bloodType}
          onChange={(v) => set((d) => void (d.bloodType = v))}
        />
      </FieldSection>

      <FieldSection title={t('personal.idsTitle')} hint={t('personal.idsHint')}>
        {personalIdFields(version).map((f) => (
          <TextField
            key={f.field}
            item={`${f.item}.`}
            label={t(`personal.id_${f.field}`)}
            hint={f.field === 'agencyEmployeeNo' ? t('personal.agencyEmployeeNoHint') : undefined}
            value={x.ids[f.field]}
            onChange={(v) => set((d) => void (d.ids[f.field] = v))}
            maxLength={40}
            inputMode={f.numeric ? 'numeric' : undefined}
            placeholder={f.example || undefined}
            autoComplete="off"
            mono
            {...bind(`ids.${f.field}`)}
          />
        ))}
      </FieldSection>

      <FieldSection title={t('personal.citizenshipTitle')}>
        <ChoiceGroup
          item="16."
          legend={t('personal.citizenship')}
          options={[
            { value: 'filipino', label: t('personal.filipino') },
            { value: 'dual', label: t('personal.dual') },
          ]}
          value={x.citizenship.type}
          onChange={(v) => set((d) => void (d.citizenship.type = v))}
          className="@lg:col-span-2"
        />
        {x.citizenship.type === 'dual' && (
          <>
            <ChoiceGroup
              legend={t('personal.dualBy')}
              options={[
                { value: 'birth', label: t('personal.byBirth') },
                { value: 'naturalization', label: t('personal.byNaturalization') },
              ]}
              value={x.citizenship.dualBy}
              onChange={(v) => set((d) => void (d.citizenship.dualBy = v))}
              className="@lg:col-span-2"
              {...bind('citizenship.dualBy')}
            />
            <SelectField
              label={t('personal.country')}
              hint={t('personal.countryHint')}
              placeholder={t('personal.countryChoose')}
              options={COUNTRY_OPTIONS}
              value={x.citizenship.country}
              onChange={(v) => set((d) => void (d.citizenship.country = v))}
              {...bind('citizenship.country')}
            />
          </>
        )}
      </FieldSection>

      <FieldSection title={`17. ${t('personal.residentialTitle')}`}>
        {addressFields('residentialAddress')}
      </FieldSection>

      <FieldSection title={`18. ${t('personal.permanentTitle')}`}>
        <CheckboxField
          label={t('personal.sameAsResidential')}
          checked={x.permanentSameAsResidential}
          onChange={(v) => set((d) => void (d.permanentSameAsResidential = v))}
          className="@lg:col-span-2"
        />
        {!x.permanentSameAsResidential && addressFields('permanentAddress')}
      </FieldSection>

      <FieldSection title={t('personal.contactTitle')} hint={t('personal.contactHint')}>
        <TextField
          item="19."
          label={t('personal.telephone')}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={40}
          value={x.telephone}
          onChange={(v) => set((d) => void (d.telephone = v))}
          {...bind('telephone')}
        />
        <TextField
          item="20."
          label={t('personal.mobile')}
          hint={t('personal.mobileHint')}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          maxLength={40}
          value={x.mobile}
          onChange={(v) => set((d) => void (d.mobile = v))}
          {...bind('mobile')}
        />
        <TextField
          item="21."
          label={t('personal.email')}
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          value={x.email}
          onChange={(v) => set((d) => void (d.email = v))}
          className="@lg:col-span-2"
          {...bind('email')}
        />
      </FieldSection>
    </div>
  );
}
