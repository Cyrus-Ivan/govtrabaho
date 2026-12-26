import { LINKS } from './links';

/**
 * What a problem report says about the app and the browser. Nothing from a document goes in: the
 * page is given without the document's id, and no answers, names or files are read.
 */
export function reportDetails(): string {
  const page = location.pathname.replace(/\/d\/[^/]+/, '/d/…');
  return [
    `GovTrabaho ${__APP_VERSION__}`,
    `Page: ${page}`,
    `Language: ${document.documentElement.lang}`,
    `Screen: ${innerWidth} × ${innerHeight}`,
    `Browser: ${navigator.userAgent}`,
  ].join('\n');
}

/** A new bug report on GitHub with the details filled in. The reader sends it, after seeing it. */
export function reportUrl(details: string): string {
  const query = new URLSearchParams({ template: 'bug_report.yml', device: details });
  return `${LINKS.issues}/new?${query.toString()}`;
}
