import { useEffect } from 'react';
import { useRouterState } from '@tanstack/react-router';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { isStepId } from '@/features/wizard/steps';
import { plainPath } from '@/lib/paths';

/**
 * The browser tab's name for a page. The document's own name is left out on purpose: it is usually
 * the applicant's name, and tab titles stay in the browser's history.
 */
export function pageTitle(t: TFunction, pathname: string): string {
  const [first, second, , step] = plainPath(pathname).split('/').filter(Boolean);
  let page: string | null = null;
  if (first === 'pds') {
    if (!second) page = t('docs.toolName');
    else if (step && isStepId(step)) page = t(`steps.${step}.title`);
  } else if (first === 'compare') page = t('nav.compare');
  else if (first === 'help') page = t('help.title');
  else if (first === 'about') page = t('nav.about');
  else if (first === 'privacy') page = t('nav.privacy');
  return page ? `${page} · ${t('app.name')}` : `${t('app.name')}: ${t('landing.tabTitle')}`;
}

export function usePageTitle() {
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const title = pageTitle(t, pathname);
  useEffect(() => {
    document.title = title;
  }, [title]);
}
