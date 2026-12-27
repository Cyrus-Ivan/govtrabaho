import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, SwitchCamera } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { canvasToBlob } from '@/lib/images';

type Facing = 'user' | 'environment';

/**
 * Live camera (FR-3.1). Nothing leaves the device: the frame is drawn to a canvas and handed to
 * the cropper. Front and rear cameras can be switched when the device has more than one.
 */
export function CameraCapture({
  onCapture,
  onCancel,
  onFail,
}: {
  onCapture: (blob: Blob) => void;
  onCancel: () => void;
  onFail: () => void;
}) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<Facing>('user');
  const [ready, setReady] = useState(false);
  const [cameras, setCameras] = useState(0);
  const fail = useEffectEvent(() => onFail());

  useEffect(() => {
    let stream: MediaStream | null = null;
    let live = true;
    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      })
      .then(async (s) => {
        if (!live) {
          s.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = s;
        const video = videoRef.current;
        if (video) {
          video.srcObject = s;
          await video.play().catch(() => {});
        }
        setReady(true);
        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (live) setCameras(devices.filter((d) => d.kind === 'videoinput').length);
      })
      .catch(() => live && fail());
    return () => {
      live = false;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [facing]);

  const capture = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    onCapture(await canvasToBlob(canvas, 'image/jpeg', 0.92));
  };

  return (
    <div className="grid justify-items-center gap-3 @lg:col-span-2">
      <p className="text-support w-full text-sm">{t('signature.cameraTip')}</p>
      <video
        ref={videoRef}
        aria-label={t('signature.cameraView')}
        playsInline
        muted
        className="bg-canvas aspect-[3/4] w-full max-w-xs rounded-md object-cover"
        // Mirror the selfie view so it moves like a mirror; the captured picture is not mirrored.
        style={facing === 'user' ? { transform: 'scaleX(-1)' } : undefined}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          onClick={() => void capture()}
          disabled={!ready}
          leftIcon={<Camera className="size-4" aria-hidden />}
        >
          {t('signature.capture')}
        </Button>
        {cameras > 1 && (
          <Button
            variant="outline"
            onClick={() => {
              setReady(false);
              setFacing((f) => (f === 'user' ? 'environment' : 'user'));
            }}
            leftIcon={<SwitchCamera className="size-4" aria-hidden />}
          >
            {t('signature.switchCamera')}
          </Button>
        )}
        <Button variant="outline" onClick={onCancel}>
          {t('signature.cancel')}
        </Button>
      </div>
    </div>
  );
}
