import { createEmptyProfile } from '@/model/profile';
import { ensureExtension, fileBaseName, stripExtension, suggestFileName } from './fileSystem';

describe('file names', () => {
  it('names an unnamed document after the applicant', () => {
    const p = createEmptyProfile();
    p.personal.name.surname = 'Dela Cruz';
    p.personal.name.firstName = 'Juan';
    expect(suggestFileName('Dela Cruz', 'Juan')).toBe('PDS_DELA-CRUZ_Juan.govtrabaho');
    expect(fileBaseName(p)).toBe('PDS_DELA-CRUZ_Juan');
  });

  it('uses the document name, made safe for every OS', () => {
    const p = createEmptyProfile();
    p.personal.name.surname = 'Dela Cruz';
    p.meta.label = '  PDS for DOH: v2 / final.  ';
    expect(fileBaseName(p)).toBe('PDS for DOH- v2 - final');
    expect(ensureExtension(fileBaseName(p))).toBe('PDS for DOH- v2 - final.govtrabaho');
  });

  it('strips only the .govtrabaho extension', () => {
    expect(stripExtension('My PDS v2.govtrabaho')).toBe('My PDS v2');
    expect(stripExtension('My PDS.GOVTRABAHO')).toBe('My PDS');
    expect(stripExtension('Version 2.1')).toBe('Version 2.1');
  });
});
