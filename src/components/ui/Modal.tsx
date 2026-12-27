import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useReturnFocus } from './useReturnFocus';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  closeLabel: string;
  /** Prevent closing by clicking outside (e.g. while a question is pending). */
  modalOnly?: boolean;
}

/** Accessible dialog: a bottom sheet on phones, a centred card from 640px. */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  closeLabel,
  modalOnly,
}: ModalProps) {
  const returnFocus = useReturnFocus();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="bg-overlay data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-40" />
        <Dialog.Content
          {...returnFocus}
          onPointerDownOutside={modalOnly ? (e) => e.preventDefault() : undefined}
          className={
            'bg-surface text-strong data-[state=open]:animate-in fixed z-50 flex max-h-[92dvh] flex-col shadow-lg ' +
            'data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 rounded-t-2xl ' +
            'sm:data-[state=open]:zoom-in-95 sm:data-[state=open]:slide-in-from-bottom-0 sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[min(36rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl'
          }
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <div className="border-line flex items-start justify-between gap-3 border-b px-5 pt-4 pb-3">
            <div className="min-w-0">
              <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
              {description && (
                <Dialog.Description className="text-support mt-1 text-sm">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close
              className="hover:bg-hover -mr-2 grid size-10 shrink-0 place-items-center rounded-lg"
              aria-label={closeLabel}
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="pb-safe min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
