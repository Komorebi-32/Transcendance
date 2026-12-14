import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_LANGUAGE, LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from './languages';

/**
 * A native <select>: keyboard and screen readers work without extra code.
 * Each option has its own `lang`, so "Español" is read with a Spanish voice.
 * Unstyled on purpose: the design system (group B) gives it its look.
 */
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const id = useId();

  return (
    <div>
      <label htmlFor={id}>{t('language.label')}</label>{' '}
      <select
        id={id}
        value={i18n.resolvedLanguage ?? DEFAULT_LANGUAGE}
        onChange={(event) => void i18n.changeLanguage(event.target.value)}
      >
        {SUPPORTED_LANGUAGES.map((lng) => (
          <option key={lng} value={lng} lang={lng}>
            {LANGUAGE_NAMES[lng]}
          </option>
        ))}
      </select>
    </div>
  );
}
