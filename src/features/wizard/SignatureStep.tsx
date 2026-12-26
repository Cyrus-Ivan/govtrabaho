import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FieldSection } from '@/components/form/FieldSection';
import { ACCEPTS_E_SIGNATURE } from '@/forms/render/sections/signature';
import { VERSION_INFO } from '@/forms/versions';
import { PhotoPanel } from '@/features/signature/PhotoPanel';
import { SignaturePanel } from '@/features/signature/SignaturePanel';
import { useSession } from '@/stores/session';

/** PDS item 42: ID photo and e-signature (FR-3.1, FR-3.2). Images stay in this browser. */
export function SignatureStep() {
  const { t } = useTranslation();
  const profile = useSession((s) => s.profile);
  const [announcement, setAnnouncement] = useState('');
  if (!profile) return null;

  const version = profile.meta.pdsVersion;
  const year = VERSION_INFO[version].shortLabel;
  // Re-announce the same message (e.g. saving twice) by toggling a trailing space.
  const announce = (message: string) =>
    setAnnouncement((prev) => (prev === message ? `${message} ` : message));

  return (
    <div className="grid grid-cols-1 gap-8">
      <FieldSection
        title={`42. ${t('signature.photoTitle')}`}
        hint={
          <>
            {t('signature.photoGuide')}{' '}
            {version === 'pds-2017'
              ? t('signature.photoSize2017')
              : t('signature.photoSize', { year })}
          </>
        }
      >
        <PhotoPanel profile={profile} announce={announce} />
      </FieldSection>

      <FieldSection
        title={`42. ${t('signature.signatureTitle')}`}
        hint={
          ACCEPTS_E_SIGNATURE[version]
            ? t('signature.eSignatureOk', { year })
            : t('signature.wetSignature2017')
        }
      >
        <SignaturePanel profile={profile} announce={announce} />
      </FieldSection>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
