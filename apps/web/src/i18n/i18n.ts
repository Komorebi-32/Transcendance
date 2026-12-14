import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { z } from 'zod';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from './languages';
import { NAMESPACES, resources } from './resources';
import { validationMessage } from './validation';

// Screen readers pick their voice from <html lang>: keep it in step with the
// language shown (WCAG 3.1.1). Registered before init, so the first language counts too.
i18n.on('languageChanged', () => {
  document.documentElement.lang = i18n.resolvedLanguage ?? DEFAULT_LANGUAGE;
});

void i18n
  .use(LanguageDetector) // picks the first language: saved choice, then the browser's
  .use(initReactI18next) // lets components re-render when the language changes
  .init({
    resources,
    supportedLngs: SUPPORTED_LANGUAGES,
    nonExplicitSupportedLngs: true, // a browser asking for fr-FR or es-MX gets fr or es
    fallbackLng: DEFAULT_LANGUAGE, // a key missing in fr or es shows the English text
    ns: NAMESPACES,
    defaultNS: 'common', // t('x') means t('common:x')
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'lang',
      caches: ['localStorage'], // the switcher's choice is remembered on this browser
    },
    interpolation: { escapeValue: false }, // React already escapes what it renders
    initAsync: false, // translations are bundled: ready before the first render
  });

// Form checks with Zod (shared schemas included) show their messages in the member's language
z.config({ customError: (issue) => validationMessage(i18n.t, issue) });
export default i18n;
