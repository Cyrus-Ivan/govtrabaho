import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, ImageUp, Trash2, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { canUseCamera, imageFileProblem } from '@/lib/images';
import { useAssetUrl } from '@/lib/useAssetUrls';
import type { Profile } from '@/model/profile';
import { CameraCapture } from './CameraCapture';
import { removeDeclarationAsset, setDeclarationAsset } from './declarationAssets';
import { ImageFileButton } from './ImageFileButton';
import { PhotoCropper } from './PhotoCropper';

type Mode = { kind: 'view' } | { kind: 'camera' } | { kind: 'crop'; source: Blob };

/** Item 42 photo (FR-3.1): upload or take a picture, crop it to 3.5:4.5, store it in the browser. */
export function PhotoPanel({
  profile,
  announce,
}: {
  profile: Profile;
  announce: (message: string) => void;
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>({ kind: 'view' });
  const [problem, setProblem] = useState<string | null>(null);
  const photoId = profile.declaration.photoAssetId;
  const url = useAssetUrl(profile.id, photoId);
  const camera = canUseCamera();

  const [cropKey, setCropKey] = useState(0);
  const crop = (source: Blob) => {
    setCropKey((k) => k + 1);
    setMode({ kind: 'crop', source });
  };

  const pick = (file: File) => {
    const issue = imageFileProblem(file);
    if (issue) return setProblem(t(`signature.${issue}`));
    setProblem(null);
    crop(file);
  };

  const save = async (blob: Blob) => {
    try {
      await setDeclarationAsset('photo', blob);
      setMode({ kind: 'view' });
      announce(t('signature.photoSaved'));
    } catch {
      setProblem(t('signature.saveFailed'));
    }
  };

  const remove = async () => {
    await removeDeclarationAsset('photo');
    announce(t('signature.photoRemoved'));
  };

  const problemNote = problem && (
    <p role="alert" className="text-danger-text text-sm @lg:col-span-2">
      {problem}
    </p>
  );

  if (mode.kind === 'camera')
    return (
      <>
        <CameraCapture
          onCapture={crop}
          onCancel={() => setMode({ kind: 'view' })}
          onFail={() => {
            setProblem(t('signature.cameraFailed'));
            setMode({ kind: 'view' });
          }}
        />
        {problemNote}
      </>
    );

  if (mode.kind === 'crop')
    return (
      <>
        <PhotoCropper
          key={cropKey}
          source={mode.source}
          onDone={save}
          onCancel={() => setMode({ kind: 'view' })}
          onError={() => {
            setProblem(t('signature.unreadable'));
            setMode({ kind: 'view' });
          }}
        />
        {problemNote}
      </>
    );

  return (
    <div className="flex flex-wrap items-start gap-4 @lg:col-span-2">
      <div className="border-line-strong bg-canvas grid aspect-[3.5/4.5] w-28 shrink-0 place-items-center overflow-hidden rounded-sm border">
        {url ? (
          <img src={url} alt={t('signature.photoAlt')} className="size-full object-cover" />
        ) : (
          <span className="text-support grid justify-items-center gap-1 p-2 text-center text-xs">
            <User className="size-8" aria-hidden />
            {t('signature.noPhoto')}
          </span>
        )}
      </div>
      <div className="grid min-w-0 flex-1 basis-56 grid-cols-1 content-start gap-3">
        <div className="flex flex-wrap gap-2">
          <ImageFileButton
            variant={photoId ? 'outline' : 'primary'}
            icon={<ImageUp className="size-4" aria-hidden />}
            onFile={pick}
          >
            {t('signature.upload')}
          </ImageFileButton>
          {camera ? (
            <Button
              variant="outline"
              leftIcon={<Camera className="size-4" aria-hidden />}
              onClick={() => {
                setProblem(null);
                setMode({ kind: 'camera' });
              }}
            >
              {t('signature.takePhoto')}
            </Button>
          ) : (
            <ImageFileButton
              capture="user"
              icon={<Camera className="size-4" aria-hidden />}
              onFile={pick}
            >
              {t('signature.takePhoto')}
            </ImageFileButton>
          )}
          {photoId && (
            <Button
              variant="ghost"
              leftIcon={<Trash2 className="size-4" aria-hidden />}
              onClick={() => void remove()}
            >
              {t('signature.removePhoto')}
            </Button>
          )}
        </div>
        {photoId && <p className="text-support text-sm">{t('signature.replaceNote')}</p>}
        {problemNote}
      </div>
    </div>
  );
}
