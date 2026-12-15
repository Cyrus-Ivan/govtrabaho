import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { SectionLink } from '@/components/layout/SectionLink';

/** Back to the landing page, at the section this page belongs to. */
export function BackHome({ section }: { section: string }) {
  const { t } = useTranslation();
  return (
    <SectionLink
      section={section}
      className="text-link hover:bg-hover mb-6 -ml-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 font-medium"
    >
      <ArrowLeft className="size-4" aria-hidden />
      {t('nav.backHome')}
    </SectionLink>
  );
}
