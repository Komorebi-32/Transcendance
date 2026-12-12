/**
 * The languages of the web app. Owner: A (platform).
 * English is the reference: every other language must have exactly its keys
 * (checked by locales.test.ts).
 */
export const SUPPORTED_LANGUAGES = ['en', 'fr', 'es'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** Used when the browser asks for a language we don't have, and for any missing key. */
export const DEFAULT_LANGUAGE: Language = 'en';

/** Each language written in itself, so a member finds theirs whatever the current language. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
};

export function isLanguage(value: string): value is Language {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}
