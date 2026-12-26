import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { plainPath } from '@/lib/paths';

type SectionLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  /** Landing page section id. Without one, the link goes to the top of the landing page. */
  section?: string;
};

/**
 * A link to a section of the landing page. From another page it navigates to /#section; on the
 * landing page itself it scrolls there, even when that section is already in the URL.
 */
export const SectionLink = forwardRef<HTMLAnchorElement, SectionLinkProps>(function SectionLink(
  { section, onClick, ...props },
  ref,
) {
  const onLanding = useRouterState({ select: (s) => plainPath(s.location.pathname) === '/' });
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (!onLanding || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const target = section ? document.getElementById(section) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0 });
  };
  return <Link ref={ref} to="/" hash={section} onClick={handleClick} {...props} />;
});
