import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en';
import fil from './fil';
import { loadPrefs } from '@/lib/prefs';

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'fil', label: 'Filipino', short: 'FIL' },
] as const;

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fil: { translation: fil } },
  lng: loadPrefs().language,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') document.documentElement.lang = lng === 'fil' ? 'fil' : 'en';
});

export default i18n;
