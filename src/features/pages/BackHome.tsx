import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { SectionLink } from '@/components/layout/SectionLink';
import { cn } from '@/lib/cn';

/** Back to the landing page, at the section this page belongs to. */
export function BackHome({ section, className = 'mb-6' }: { section: string; className?: string }) {
  const { t } = useTranslation();
  return (
    <SectionLink
      section={section}
      className={cn(
        'text-link hover:bg-hover -ml-2 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 font-medium',
        className,
      )}
    >
      <ArrowLeft className="size-4" aria-hidden />
      {t('nav.backHome')}
    </SectionLink>
  );
}
