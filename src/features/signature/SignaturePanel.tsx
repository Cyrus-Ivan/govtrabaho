import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ImageUp, PenLine, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { imageFileProblem, loadImage, signatureFromImage } from '@/lib/images';
import { useAssetUrl } from '@/lib/useAssetUrls';
import type { Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import { MAX_ASSET_BYTES } from '@/session/format';
import { removeDeclarationAsset, setDeclarationAsset } from './declarationAssets';
import { ImageFileButton } from './ImageFileButton';
import { SignaturePad } from './SignaturePad';

/**
 * Item 42 e-signature (FR-3.2): draw it on a pad, or upload a picture of a signature (paper
 * removed, trimmed). Stored as a transparent PNG.
 */
export function SignaturePanel({
  profile,
  announce,
}: {
  profile: Profile;
  announce: (message: string) => void;
}) {
  const { t } = useTranslation();
  const signatureId = profile.declaration.signatureAssetId;
  const url = useAssetUrl(profile.id, signatureId);
  const [editing, setEditing] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /** Set by Cancel, so the pad does not save the drawing on its way out. */
  const discard = useRef(false);

  const save = async (blob: Blob): Promise<boolean> => {
    // Another document was opened while the drawing was being saved.
    if (useSession.getState().profile?.id !== profile.id) return false;
    if (blob.size > MAX_ASSET_BYTES) {
      setProblem(t('signature.tooLarge'));
      return false;
    }
    try {
      await setDeclarationAsset('signature', blob);
      setProblem(null);
      setEditing(false);
      announce(t('signature.signatureSaved'));
      return true;
    } catch {
      setProblem(t('signature.saveFailed'));
      return false;
    }
  };

  const upload = async (file: File) => {
    const issue = imageFileProblem(file);
    if (issue) return setProblem(t(`signature.${issue}`));
    setBusy(true);
    try {
      let img: HTMLImageElement;
      try {
        img = await loadImage(file);
      } catch {
        return setProblem(t('signature.unreadable'));
      }
      const blob = await signatureFromImage(img);
      if (!blob) return setProblem(t('signature.noInk'));
      await save(blob);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    await removeDeclarationAsset('signature');
    announce(t('signature.signatureRemoved'));
  };

  const problemNote = problem && (
    <p role="alert" className="text-danger-text text-sm">
      {problem}
    </p>
  );

  if (signatureId && !editing)
    return (
      <div className="grid min-w-0 grid-cols-1 gap-3 @lg:col-span-2">
        <div className="border-line-strong grid h-32 max-w-md place-items-center rounded-md border bg-white p-3">
          {url && (
            <img
              src={url}
              alt={t('signature.signatureAlt')}
              className="max-h-full max-w-full object-contain"
            />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            leftIcon={<PenLine className="size-4" aria-hidden />}
            onClick={() => {
              setProblem(null);
              discard.current = false;
              setEditing(true);
            }}
          >
            {t('signature.replaceSignature')}
          </Button>
          <Button
            variant="ghost"
            leftIcon={<Trash2 className="size-4" aria-hidden />}
            onClick={() => void remove()}
          >
            {t('signature.removeSignature')}
          </Button>
        </div>
        {problemNote}
      </div>
    );

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 @lg:col-span-2">
      <SignaturePad
        onSave={save}
        onEmpty={() => setProblem(t('signature.emptyPad'))}
        discard={discard}
      />
      <div className="border-line grid grid-cols-1 gap-2 border-t pt-4">
        <p className="text-support text-sm">{t('signature.uploadSignatureHint')}</p>
        <div className="flex flex-wrap gap-2">
          <ImageFileButton
            icon={<ImageUp className="size-4" aria-hidden />}
            onFile={(file) => void upload(file)}
            disabled={busy}
            className="text-left whitespace-normal!"
          >
            {busy ? t('signature.saving') : t('signature.uploadSignature')}
          </ImageFileButton>
          {editing && (
            <Button
              variant="ghost"
              onClick={() => {
                discard.current = true;
                setEditing(false);
              }}
            >
              {t('signature.cancel')}
            </Button>
          )}
        </div>
      </div>
      {problemNote}
    </div>
  );
}
