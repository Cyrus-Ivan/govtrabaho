import { useTranslation } from 'react-i18next';
import { DateField } from '@/components/form/DateField';
import { FieldSection } from '@/components/form/FieldSection';
import { TextField } from '@/components/form/TextField';
import { Button } from '@/components/ui/Button';
import { GOVERNMENT_ID_SUGGESTIONS } from '@/forms/references';
import { validateReferences } from '@/forms/validate/references';
import { VERSION_INFO } from '@/forms/versions';
import { todayIso } from '@/lib/dates';
import type { Profile } from '@/model/profile';
import { useSectionForm } from './useSectionForm';

type Reference = Profile['references'][number];
type GovernmentId = Profile['declaration']['governmentId'];

/** Items 41–42: three references, a government-issued ID, and the date accomplished. */
export function ReferencesStep() {
  const { t } = useTranslation();
  // Spans `references` and `declaration`, so fields bind full profile paths.
  const { profile, update, bind } = useSectionForm(validateReferences, '');
  if (!profile) return null;

  const version = profile.meta.pdsVersion;
  const format = VERSION_INFO[version].dateFormat;
  const wording = version === 'pds-2017' ? '2017' : '2026';
  const id = profile.declaration.governmentId;
  const setRef = (i: number, key: keyof Reference, v: string) =>
    update((p) => void (p.references[i]![key] = v));
  const setId = (key: keyof GovernmentId, v: string) =>
    update((p) => void (p.declaration.governmentId[key] = v));
  const dateInvalid = t('issues.dateInvalid', { format });

  return (
    <div className="grid grid-cols-1 gap-8">
      <FieldSection title={`41. ${t('references.title')}`} hint={t('references.hint')}>
        {profile.references.map((r, i) => {
          const headingId = `reference-${i}`;
          return (
            <section
              key={i}
              aria-labelledby={headingId}
              className="border-line bg-canvas @container grid grid-cols-1 gap-4 rounded-lg border p-3 sm:p-4 @lg:col-span-2"
            >
              <h3 id={headingId} className="font-semibold">
                {t('references.reference', { n: i + 1 })}
              </h3>
              <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
                <TextField
                  label={t('references.name')}
                  hint={t('references.nameHint')}
                  value={r.name}
                  onChange={(v) => setRef(i, 'name', v)}
                  autoComplete="off"
                  className="@lg:col-span-2"
                  {...bind(`references.${i}.name`)}
                />
                <TextField
                  label={t(`references.address_${wording}`)}
                  value={r.address}
                  onChange={(v) => setRef(i, 'address', v)}
                  autoComplete="off"
                />
                <TextField
                  label={t(`references.contact_${wording}`)}
                  hint={t('references.contactHint')}
                  value={r.contact}
                  onChange={(v) => setRef(i, 'contact', v)}
                  maxLength={254}
                  autoComplete="off"
                  {...bind(`references.${i}.contact`)}
                />
              </div>
            </section>
          );
        })}
      </FieldSection>

      <FieldSection title={`42. ${t('references.idTitle')}`} hint={t('references.idHint')}>
        <TextField
          label={t('references.idType')}
          hint={t('references.idTypeHint')}
          value={id.type}
          onChange={(v) => setId('type', v)}
          suggestions={GOVERNMENT_ID_SUGGESTIONS}
          autoComplete="off"
        />
        <TextField
          label={t('references.idNumber')}
          value={id.number}
          onChange={(v) => setId('number', v)}
          maxLength={60}
          autoComplete="off"
          mono
        />
        <DateField
          label={t('references.issuedDate')}
          hint={format}
          invalidMessage={dateInvalid}
          value={id.issuedDate}
          onChange={(v) => setId('issuedDate', v)}
          format={format}
          {...bind('declaration.governmentId.issuedDate')}
        />
        <TextField
          label={t('references.issuedPlace')}
          hint={t('references.issuedPlaceHint')}
          value={id.issuedPlace}
          onChange={(v) => setId('issuedPlace', v)}
          autoComplete="off"
        />
      </FieldSection>

      <FieldSection title={t('references.dateTitle')} hint={t('references.dateHint')}>
        <div className="grid grid-cols-1 gap-2">
          <DateField
            label={t('references.dateAccomplished')}
            hint={format}
            invalidMessage={dateInvalid}
            value={profile.declaration.dateAccomplished}
            onChange={(v) => update((p) => void (p.declaration.dateAccomplished = v))}
            format={format}
            {...bind('declaration.dateAccomplished')}
          />
          <Button
            variant="outline"
            className="justify-self-start"
            onClick={() => update((p) => void (p.declaration.dateAccomplished = todayIso()))}
          >
            {t('form.useToday')}
          </Button>
        </div>
      </FieldSection>
    </div>
  );
}
