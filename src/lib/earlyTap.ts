import { useLayoutEffect, useState } from 'react';

declare global {
  interface Window {
    /** Kept by public/boot.js: the header menu tapped last while it was only a plain icon, if any. */
    earlyTap?: string | null;
  }
}

/**
 * Open state of a header menu (its `data-menu` in SiteHeader). It opens by itself when the visitor
 * tapped it before it was ready.
 */
export function useHeaderMenu(menu: 'settings' | 'site') {
  const [open, setOpen] = useState(false);
  // Checked when the menu appears, not when it is first drawn: React can hold a drawn menu back for a
  // moment, and a tap then still lands on the plain icon.
  useLayoutEffect(() => {
    if (window.earlyTap !== menu) return;
    window.earlyTap = null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the tap is only known once this is on the page
    setOpen(true);
  }, [menu]);
  return { open, onOpenChange: setOpen };
}
