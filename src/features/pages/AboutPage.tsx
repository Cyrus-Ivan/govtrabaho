import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import { LINKS } from '@/lib/links';
import { BackHome } from './BackHome';

const external =
  'text-link inline-flex items-center gap-1 font-medium underline underline-offset-4';

function Out({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className={external} target="_blank" rel="noopener noreferrer">
      {children}
      <ExternalLink className="size-3.5 shrink-0" aria-hidden />
    </a>
  );
}

/** Everything about GovTrabaho: why it exists, what it does, how to contribute, and who makes it. */
export function AboutPage() {
  const { t } = useTranslation();
  const sections: { title: string; body: string; links?: { href: string; label: string }[] }[] = [
    { title: t('about.whyTitle'), body: t('about.whyBody') },
    { title: t('about.todayTitle'), body: t('about.todayBody') },
    { title: t('about.privacyTitle'), body: t('about.privacyBody') },
    {
      title: t('about.openTitle'),
      body: t('about.openBody'),
      links: [{ href: LINKS.repo, label: t('about.sourceLink') }],
    },
    {
      title: t('about.contributeTitle'),
      body: t('about.contributeBody'),
      links: [
        { href: LINKS.issues, label: t('about.issuesLink') },
        { href: LINKS.contributing, label: t('about.contributingLink') },
      ],
    },
    {
      title: t('about.securityTitle'),
      body: t('about.securityBody'),
      links: [{ href: LINKS.security, label: t('about.securityLink') }],
    },
    {
      title: t('about.builtTitle'),
      body: t('about.builtBody'),
      links: [{ href: LINKS.kapwa, label: t('about.designLink') }],
    },
    { title: t('about.makerTitle'), body: t('about.makerBody') },
    {
      title: t('about.independentTitle'),
      body: t('about.independentBody'),
      links: [{ href: LINKS.cscForms, label: t('about.officialLink') }],
    },
  ];

  return (
    <main className="container-page max-w-3xl py-8 sm:py-12">
      <BackHome section="about" />
      <h1 className="mb-3 text-3xl font-bold">{t('about.title')}</h1>
      <p className="text-support mb-10 text-lg">{t('about.lead')}</p>
      <div className="grid gap-8">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="mb-1.5 text-xl font-semibold">{s.title}</h2>
            <p className="text-support">{s.body}</p>
            {s.links && (
              <ul className="mt-3 grid gap-2">
                {s.links.map((l) => (
                  <li key={l.href}>
                    <Out href={l.href}>{l.label}</Out>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
