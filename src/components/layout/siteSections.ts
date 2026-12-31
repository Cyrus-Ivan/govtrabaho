/** Landing page sections linked from the site header, in header order (as /#id). */
export const SITE_SECTIONS = [
  { id: 'builder', label: 'nav.builder' },
  { id: 'compare', label: 'nav.compare' },
  { id: 'help', label: 'nav.help' },
  { id: 'about', label: 'nav.about' },
  { id: 'privacy', label: 'nav.privacy' },
] as const;

export type SiteSectionId = (typeof SITE_SECTIONS)[number]['id'];
