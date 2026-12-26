import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useReturnFocus } from './useReturnFocus';

export type SheetSide = 'left' | 'right' | 'bottom' | 'responsive-left';

const sides: Record<SheetSide, string> = {
  left: 'inset-y-0 left-0 w-[min(20rem,88vw)] data-[state=open]:slide-in-from-left',
  right: 'inset-y-0 right-0 w-[min(32rem,92vw)] data-[state=open]:slide-in-from-right',
  bottom: 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl data-[state=open]:slide-in-from-bottom',
  /** Bottom sheet on phones, left drawer from 640px. */
  'responsive-left':
    'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl data-[state=open]:slide-in-from-bottom ' +
    'sm:inset-x-auto sm:inset-y-0 sm:left-0 sm:max-h-none sm:w-80 sm:rounded-none sm:data-[state=open]:slide-in-from-left',
};

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  side?: SheetSide;
  children: ReactNode;
  closeLabel: string;
}

/** Accessible modal panel (Radix Dialog) used for drawers, bottom sheets and slide-overs. */
export function Sheet({
  open,
  onOpenChange,
  title,
  side = 'left',
  children,
  closeLabel,
}: SheetProps) {
  const returnFocus = useReturnFocus();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="bg-overlay data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-40" />
        <Dialog.Content
          {...returnFocus}
          aria-describedby={undefined}
          className={cn(
            'bg-surface data-[state=open]:animate-in fixed z-50 flex flex-col shadow-lg',
            sides[side],
          )}
        >
          <div className="border-line flex items-center justify-between gap-2 border-b px-4 py-3">
            <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
            <Dialog.Close
              className="hover:bg-hover grid size-10 place-items-center rounded-lg"
              aria-label={closeLabel}
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="pb-safe min-h-0 flex-1 overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
