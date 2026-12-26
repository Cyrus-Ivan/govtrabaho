// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { licenseText } from './licenses';

describe('licenseText', () => {
  const text = licenseText(process.cwd());

  it('has the notice of every font and library the site ships', () => {
    for (const name of ['@fontsource/arimo', '@fontsource-variable/inter', 'react', 'pdf-lib'])
      expect(text).toMatch(new RegExp(`^${name} \\d`, 'm'));
    expect(text).toContain('SIL OPEN FONT LICENSE');
  });

  it('includes what those need in turn, but no development tools', () => {
    expect(text).toMatch(/^pako \d/m);
    expect(text).not.toMatch(/^(vitest|eslint|typescript) \d/m);
  });
});
