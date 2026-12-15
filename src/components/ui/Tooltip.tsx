import { useEffect, useId, useState, type ReactElement, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

function isFocusVisible(el: HTMLElement): boolean {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
}

/**
 * A small hint shown on hover and keyboard focus, below its trigger and aligned to its right edge.
 * Escape hides it (WCAG 1.4.13). The trigger is described by it (`aria-describedby`), so screen
 * readers hear the hint too. Touch screens have no hover: put anything essential where a tap leads.
 */
export function Tooltip({
  content,
  children,
  className,
}: {
  content: ReactNode;
  /** Render prop: spread `describedBy` onto the trigger as `aria-describedby`. */
  children: (describedBy: string) => ReactElement;
  className?: string;
}) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = (hovered || focused) && !dismissed;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDismissed(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div
      className={cn('relative', className)}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        setDismissed(false);
        setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => {
        // Only keyboard focus: a click that focuses the button should not pop the hint.
        if (!isFocusVisible(e.target as HTMLElement)) return;
        setDismissed(false);
        setFocused(true);
      }}
      onBlur={() => setFocused(false)}
    >
      {children(id)}
      <div
        id={id}
        role="tooltip"
        className={cn(
          'border-line bg-surface text-strong pointer-events-none absolute top-full right-0 z-50 mt-2 w-max max-w-72 rounded-lg border px-3 py-2 text-left text-sm font-normal shadow-lg transition-opacity',
          open ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        {content}
      </div>
    </div>
  );
}
