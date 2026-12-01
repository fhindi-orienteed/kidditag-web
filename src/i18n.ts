import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar'],
    defaultNS: 'translation',
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    resources: {
      en: { translation: {} },
      ar: { translation: {} },
    },
    interpolation: {
      escapeValue: false,
    },
  });

// Load translations dynamically
const loadTranslations = async (lng: string) => {
  const res = await fetch(`/locales/${lng}/translation.json`);
  const data = await res.json();
  i18n.addResourceBundle(lng, 'translation', data, true, true);
};

// Load both on init
loadTranslations('en');
loadTranslations('ar');

export default i18n;
