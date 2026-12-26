import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';
import { CheckboxField } from '@/components/form/CheckboxField';
import { FieldSection } from '@/components/form/FieldSection';
import { StringList } from '@/components/form/StringList';
import { TextAreaField } from '@/components/form/TextAreaField';
import { TextField } from '@/components/form/TextField';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { validateWes } from '@/forms/validate/wes';
import { emptyWesEntry, wesDuration, wesJobs, type WesEntry } from '@/forms/wes';
import type { WorkEntry } from '@/forms/work';
import { newId, type Profile } from '@/model/profile';
import { openPreview } from '@/stores/previewUi';
import { useSectionForm } from './useSectionForm';

/** Bullets a job can have (the schema's limit). */
const MAX_BULLETS = 50;

/**
 * Work Experience Sheet (Attachment to CS Form No. 212). Jobs come from the PDS work section, so
 * only the sheet's own details are typed here. A job gets its WES record when first included, and
 * keeps it when left out again.
 */
export function WesStep() {
  const { t } = useTranslation();
  const { profile, update, bind } = useSectionForm(validateWes, 'wes');
  if (!profile) return null;

  const version = profile.meta.wesVersion;
  const jobs = wesJobs(profile);
  const entryOf = (p: Profile, workId: string) => p.wes.entries.find((e) => e.workId === workId);

  const setInclude = (work: WorkEntry, include: boolean) =>
    update((p) => {
      const entry = entryOf(p, work.id);
      if (entry) entry.include = include;
      else if (include) p.wes.entries.push(emptyWesEntry(newId(), work.id));
    });
  const edit = (workId: string, change: Partial<WesEntry>) =>
    update((p) => {
      const entry = entryOf(p, workId);
      if (entry) Object.assign(entry, change);
    });

  return (
    <div className="grid grid-cols-1 gap-8">
      <FieldSection title={t('wes.targetTitle')} hint={t('wes.targetHint')}>
        <TextField
          label={t('wes.target')}
          className="@lg:col-span-2"
          value={profile.wes.targetPosition}
          onChange={(v) => update((p) => void (p.wes.targetPosition = v))}
          {...bind('targetPosition')}
        />
      </FieldSection>

      {jobs.length === 0 ? (
        <div className="grid justify-items-start gap-3">
          <p className="text-support">{profile.work.na ? t('wes.noWork') : t('wes.noJobs')}</p>
          <Link
            to="/pds/d/$docId/$step"
            params={{ docId: profile.id, step: 'work' }}
            className={buttonClasses('outline', 'md')}
          >
            {t('wes.goToWork')}
          </Link>
        </div>
      ) : (
        <>
          <div>
            <h2 className="text-lg font-bold">{t('wes.jobsTitle')}</h2>
            <p className="text-support mt-1 text-sm">{t('wes.jobsHint')}</p>
          </div>
          {jobs.map((work) => {
            const entry = entryOf(profile, work.id);
            const included = !!entry?.include;
            const at = (field: string) => bind(`${entry?.id}.${field}`);
            const text = (key: 'officeUnit' | 'supervisor' | 'agencyLocation') => ({
              value: entry?.[key] ?? '',
              onChange: (v: string) => edit(work.id, { [key]: v }),
              ...at(key),
            });
            return (
              <FieldSection
                key={work.id}
                title={work.positionTitle.trim() || t('wes.untitledJob')}
                hint={[work.agency.trim(), wesDuration(work, version)].filter(Boolean).join(' · ')}
              >
                <CheckboxField
                  label={t('wes.include')}
                  checked={included}
                  onChange={(v) => setInclude(work, v)}
                  className="@lg:col-span-2"
                />
                {included && entry && (
                  <>
                    <TextField
                      label={t('wes.officeUnit')}
                      hint={t('wes.officeUnitHint')}
                      {...text('officeUnit')}
                    />
                    <TextField
                      label={t('wes.supervisor')}
                      hint={t('wes.supervisorHint')}
                      {...text('supervisor')}
                    />
                    <TextField
                      label={t('wes.agencyLocation')}
                      hint={t('wes.agencyLocationHint')}
                      className="@lg:col-span-2"
                      {...text('agencyLocation')}
                    />
                    <div className="space-y-2 @lg:col-span-2">
                      <h3 className="font-semibold">{t('wes.accomplishments')}</h3>
                      <p className="text-support text-sm">{t('wes.accomplishmentsHint')}</p>
                      <StringList
                        values={entry.accomplishments}
                        onChange={(accomplishments) => edit(work.id, { accomplishments })}
                        title={(_, i) => t('wes.accomplishment', { n: i + 1 })}
                        addLabel={t('wes.addAccomplishment')}
                        emptyText={t('wes.noAccomplishments')}
                        max={MAX_BULLETS}
                        renderItem={(value, i, set) => (
                          <TextAreaField
                            label={t('wes.accomplishment', { n: i + 1 })}
                            className="@lg:col-span-2"
                            value={value}
                            onChange={set}
                          />
                        )}
                      />
                    </div>
                    <div className="space-y-2 @lg:col-span-2">
                      <h3 className="font-semibold">{t('wes.duties')}</h3>
                      <p className="text-support text-sm">{t('wes.dutiesHint')}</p>
                      <StringList
                        values={entry.duties}
                        onChange={(duties) => edit(work.id, { duties })}
                        title={(_, i) => t('wes.duty', { n: i + 1 })}
                        addLabel={t('wes.addDuty')}
                        emptyText={t('wes.noDuties')}
                        max={MAX_BULLETS}
                        renderItem={(value, i, set) => (
                          <TextAreaField
                            label={t('wes.duty', { n: i + 1 })}
                            className="@lg:col-span-2"
                            value={value}
                            onChange={set}
                          />
                        )}
                      />
                      {at('duties').error && (
                        <p className="text-danger-text text-sm">{at('duties').error}</p>
                      )}
                    </div>
                  </>
                )}
              </FieldSection>
            );
          })}
          <div>
            <Button
              variant="outline"
              onClick={() => openPreview('wes')}
              leftIcon={<FileText className="size-4" aria-hidden />}
            >
              {t('wes.preview')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
