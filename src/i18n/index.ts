import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en';

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'fil', label: 'Filipino', short: 'FIL' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') document.documentElement.lang = lng === 'fil' ? 'fil' : 'en';
});

/** Only the latest choice counts when languages are switched faster than they load. */
let wanted: Language = 'en';

/**
 * Shows the app in a language. English comes with the app; Filipino is downloaded when it is first
 * used. If that fails, the language on screen stays.
 */
export async function showLanguage(language: Language): Promise<void> {
  wanted = language;
  if (language === 'fil' && !i18n.hasResourceBundle('fil', 'translation')) {
    try {
      const { default: fil } = await import('./fil');
      i18n.addResourceBundle('fil', 'translation', fil);
    } catch {
      return;
    }
  }
  if (wanted === language) await i18n.changeLanguage(language);
}

export default i18n;
