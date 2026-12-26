import { useRef } from 'react';

/**
 * For dialogs opened from code, which have no trigger of their own: gives the focus back to the
 * control that opened them, so keyboard and screen reader users keep their place. For a menu item,
 * which is gone by then, that is the menu's button. Spread the result on the dialog's content.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: () => {
      const active = document.activeElement as HTMLElement | null;
      const menu = active?.closest('[role="menu"]')?.getAttribute('aria-labelledby');
      opener.current = menu ? document.getElementById(menu) : active;
    },
    onCloseAutoFocus: (e: Event) => {
      e.preventDefault();
      // Something else already took the focus, e.g. the heading of a newly opened section.
      if (document.activeElement && document.activeElement !== document.body) return;
      opener.current?.focus({ preventScroll: true });
    },
  };
}
