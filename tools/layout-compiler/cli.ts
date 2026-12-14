/**
 * Compile the official templates in `templates/` into `src/forms/layouts/*.json`.
 * Run with `npm run layouts`.
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { compileWorkbook } from './compile.ts';

export const VERSIONS = ['pds-2026', 'pds-2025', 'pds-2017'] as const;

const root = fileURLToPath(new URL('../../', import.meta.url));

/** Same output the CLI writes; the layout test compares it with the committed files. */
export async function buildLayoutJson(version: (typeof VERSIONS)[number]): Promise<string> {
  const data = await readFile(`${root}templates/${version}.xlsx`);
  const source = createHash('sha256').update(data).digest('hex');
  const layout = await compileWorkbook(new Uint8Array(data), { version, source });
  return `${JSON.stringify(layout)}\n`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const version of VERSIONS) {
    const json = await buildLayoutJson(version);
    await writeFile(`${root}src/forms/layouts/${version}.json`, json);
    console.log(`${version}: ${(json.length / 1024).toFixed(0)} KB`);
  }
}
