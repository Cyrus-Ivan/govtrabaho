import i18n, { showLanguage } from './index';

describe('showLanguage', () => {
  afterEach(() => showLanguage('en'));

  it('downloads Filipino when it is first used', async () => {
    expect(i18n.hasResourceBundle('fil', 'translation')).toBe(false);
    await showLanguage('fil');
    expect(i18n.t('file.close')).toBe('Isara');
    expect(document.documentElement.lang).toBe('fil');
  });

  it('keeps the last choice when languages are switched quickly', async () => {
    const first = showLanguage('fil');
    const second = showLanguage('en');
    await Promise.all([first, second]);
    expect(i18n.language).toBe('en');
  });
});
