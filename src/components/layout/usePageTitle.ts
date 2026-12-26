import { useEffect } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { isStepId } from '@/features/wizard/steps';

/**
 * Names the browser tab after the page. The document's own name is left out on purpose: it is
 * usually the applicant's name, and tab titles stay in the browser's history.
 */
export function usePageTitle() {
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [first, second, , step] = pathname.split('/').filter(Boolean);

  let page: string | null = null;
  if (first === 'pds') {
    if (!second) page = t('docs.toolName');
    else if (step && isStepId(step)) page = t(`steps.${step}.title`);
  } else if (first === 'help') page = t('help.title');
  else if (first === 'about') page = t('nav.about');
  else if (first === 'privacy') page = t('nav.privacy');

  const title = page ? `${page} · ${t('app.name')}` : `${t('app.name')}: ${t('landing.title')}`;
  useEffect(() => {
    document.title = title;
  }, [title]);
}
