import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';

interface Manifest {
  name: string;
  version: string;
  license?: string;
  repository?: string | { url: string };
  dependencies?: Record<string, string>;
}

const readManifest = (dir: string) =>
  JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as Manifest;

/** The folder Node would load `name` from, starting at `from`. */
function findPackage(name: string, from: string): string | null {
  for (let dir = from; ; dir = dirname(dir)) {
    const candidate = join(dir, 'node_modules', name);
    if (existsSync(join(candidate, 'package.json'))) return candidate;
    if (dir === dirname(dir)) return null;
  }
}

/** The licences of everything the site is built with: `dependencies`, and what those need. */
export function licenseText(root: string): string {
  const seen = new Set<string>();
  const packages: Array<{ manifest: Manifest; dir: string }> = [];
  const visit = (dir: string) => {
    for (const name of Object.keys(readManifest(dir).dependencies ?? {})) {
      const found = findPackage(name, dir);
      if (!found || seen.has(found)) continue;
      seen.add(found);
      packages.push({ manifest: readManifest(found), dir: found });
      visit(found);
    }
  };
  visit(root);

  const parts = packages
    .sort((a, b) => a.manifest.name.localeCompare(b.manifest.name))
    .map(({ manifest, dir }) => {
      const file = readdirSync(dir).find((f) => /^(licen[cs]e|copying)/i.test(f));
      const { repository } = manifest;
      const source = typeof repository === 'string' ? repository : repository?.url;
      return [
        `${manifest.name} ${manifest.version}${manifest.license ? ` (${manifest.license})` : ''}`,
        ...(source ? [source] : []),
        '',
        file ? readFileSync(join(dir, file), 'utf8').trim() : 'No licence file in the package.',
      ].join('\n');
    });
  return [
    'GovTrabaho is made with the software and fonts below. Thank you to the people who make them.',
    ...parts,
  ].join(`\n\n${'='.repeat(80)}\n\n`);
}

/** Ships the notices as /licenses.txt, as the font and software licences ask. */
export function licenses(root: string): Plugin {
  return {
    name: 'licenses',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'licenses.txt', source: licenseText(root) });
    },
  };
}
