import { DEFAULT_PREFS, clearPrefs, loadPrefs, updatePrefs } from './prefs';

describe('preferences (localStorage)', () => {
  beforeEach(() => localStorage.clear());

  it('returns defaults when nothing is stored', () => {
    expect(loadPrefs()).toEqual(DEFAULT_PREFS);
  });

  it('persists partial updates', () => {
    updatePrefs({
      language: 'fil',
      paper: { size: { preset: 'a4' }, scaling: 'fit', margins: 'narrow' },
    });
    const p = loadPrefs();
    expect(p.language).toBe('fil');
    expect(p.paper.size).toEqual({ preset: 'a4' });
    expect(p.docsView).toBe('grid');
  });

  it('ignores corrupt data', () => {
    localStorage.setItem('govtrabaho:prefs:v1', '{not json');
    expect(loadPrefs()).toEqual(DEFAULT_PREFS);
    localStorage.setItem('govtrabaho:prefs:v1', JSON.stringify({ language: 'klingon' }));
    expect(loadPrefs()).toEqual(DEFAULT_PREFS);
  });

  it('keeps the documents page view and sort, and rejects unknown values', () => {
    updatePrefs({ docsView: 'list', docsSort: 'name' });
    expect(loadPrefs()).toMatchObject({ docsView: 'list', docsSort: 'name' });
    localStorage.setItem('govtrabaho:prefs:v1', JSON.stringify({ docsView: 'tiles' }));
    expect(loadPrefs()).toEqual(DEFAULT_PREFS);
  });

  it('ignores the theme saved by older versions, and keeps the rest', () => {
    localStorage.setItem('govtrabaho:prefs:v1', JSON.stringify({ theme: 'dark', language: 'fil' }));
    expect(loadPrefs()).toEqual({ ...DEFAULT_PREFS, language: 'fil' });
  });

  it('clears', () => {
    updatePrefs({ language: 'fil' });
    clearPrefs();
    expect(loadPrefs().language).toBe('en');
  });
});
