import { useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import type { ButtonVariant } from '@/components/ui/buttonStyles';
import { IMAGE_TYPES } from '@/lib/images';

/** A button that opens the file picker for a JPEG/PNG/WebP image (optionally the camera). */
export function ImageFileButton({
  children,
  onFile,
  capture,
  variant = 'outline',
  icon,
  disabled,
  className,
}: {
  children: ReactNode;
  onFile: (file: File) => void;
  /** Ask phones to open the camera instead of the gallery. */
  capture?: 'user' | 'environment';
  variant?: ButtonVariant;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        variant={variant}
        leftIcon={icon}
        disabled={disabled}
        className={className}
        onClick={() => input.current?.click()}
      >
        {children}
      </Button>
      <input
        ref={input}
        type="file"
        accept={IMAGE_TYPES.join(',')}
        capture={capture}
        hidden
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
      />
    </>
  );
}
