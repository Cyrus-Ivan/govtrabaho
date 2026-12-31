/**
 * The last step of `npm run build`: turns dist/index.html into a ready-made page for every public
 * address, in English and Filipino, and writes the sitemap and robots.txt. Search engines and shared
 * links get real text, and visitors see the page before the app has started.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { routeTree } from '@/app/router';
import { pageTitle } from '@/components/layout/usePageTitle';
import i18n, { showLanguage } from '@/i18n';
import { LINKS } from '@/lib/links';
import { appShell, page, sitemap } from './html';
import { PAGES, TOOLS } from './pages';

const dist = join(process.cwd(), process.argv[2] ?? 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const image = `${LINKS.app}/share.png`;

/** Written together at the end, so a failure leaves the build as it was. */
const files = new Map<string, string>();
const write = (file: string, text: string) => files.set(file, text);

async function bodyOf(path: string): Promise<string> {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
    isServer: true,
  });
  await router.load();
  for (const { routeId } of router.state.matches) {
    const { component } = router.routesById[routeId].options;
    // The page's own code; the header's menus stay as their placeholders.
    await (component as { preload?: () => Promise<void> } | undefined)?.preload?.();
  }
  return renderToString(<RouterProvider router={router as never} />);
}

const address = (path: string) => (path === '/' ? `${LINKS.app}/` : LINKS.app + path);
const filipino = (path: string) => (path === '/' ? '/fil' : `/fil${path}`);

const listed: Parameters<typeof sitemap>[0] = [];
for (const lang of ['en', 'fil'] as const) {
  await showLanguage(lang);
  for (const p of PAGES) {
    const path = lang === 'fil' ? filipino(p.path) : p.path;
    const alternates = { en: address(p.path), fil: address(filipino(p.path)) };
    const url = address(path);
    const body = await bodyOf(path);
    if (!body.includes('<h1')) throw new Error(`${path} came out without its content`);
    write(
      path === '/' ? 'index.html' : `${path.slice(1)}.html`,
      page(
        template,
        { title: pageTitle(i18n.t, path), description: p[lang], lang, url, alternates, image },
        { path, body },
      ),
    );
    listed.push({ url, alternates });
  }
}

await showLanguage('en');
for (const tool of TOOLS) {
  const url = address(tool.path);
  write(
    `${tool.path.slice(1)}.html`,
    page(template, {
      title: pageTitle(i18n.t, tool.path),
      description: tool.en,
      lang: 'en',
      url,
      image,
    }),
  );
  listed.push({ url });
}

write('app.html', appShell(template));
write('sitemap.xml', sitemap(listed));
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${LINKS.app}/sitemap.xml\n`);
for (const [file, text] of files) {
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  writeFileSync(join(dist, file), text);
}
// The app's modules keep a channel to other tabs open, which would keep this running.
process.exit(0);
