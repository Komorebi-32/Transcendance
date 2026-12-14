import type { Language } from './languages';
import enCommon from './locales/en/common.json';
import enErrors from './locales/en/errors.json';
import enIdentity from './locales/en/identity.json';
import enSocial from './locales/en/social.json';
import enContent from './locales/en/content.json';
import frCommon from './locales/fr/common.json';
import frErrors from './locales/fr/errors.json';
import frIdentity from './locales/fr/identity.json';
import frSocial from './locales/fr/social.json';
import frContent from './locales/fr/content.json';
import esCommon from './locales/es/common.json';
import esErrors from './locales/es/errors.json';
import esIdentity from './locales/es/identity.json';
import esSocial from './locales/es/social.json';
import esContent from './locales/es/content.json';

/**
 * One namespace (one JSON file per language) per group, so groups never edit the same file.
 * common, errors: A (platform) · identity: B (welcome, log-in, room) ·
 * social: C (profile, friends, chat, legal pages) · content: D
 */
export const NAMESPACES = ['common', 'errors', 'identity', 'social', 'content'] as const;
export type Namespace = (typeof NAMESPACES)[number];

/**
 * Every translation, bundled with the app: 15 small files, so loading them over
 * the network would only add a loading state. `satisfies` makes the build fail
 * if a language misses a namespace.
 */
export const resources = {
  en: {
    common: enCommon,
    errors: enErrors,
    identity: enIdentity,
    social: enSocial,
    content: enContent,
  },
  fr: {
    common: frCommon,
    errors: frErrors,
    identity: frIdentity,
    social: frSocial,
    content: frContent,
  },
  es: {
    common: esCommon,
    errors: esErrors,
    identity: esIdentity,
    social: esSocial,
    content: esContent,
  },
} satisfies Record<Language, Record<Namespace, object>>;
