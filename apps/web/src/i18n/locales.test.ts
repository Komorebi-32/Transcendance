import { describe, expect, it } from 'vitest';
import { ErrorCodeSchema } from '@ft/shared';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from './languages';
import { NAMESPACES, resources } from './resources';

/**
 * The subject asks for "at least 3 complete language translations".
 * These tests prove "complete": every language has exactly the English keys.
 * Types only check English (TypeScript reads JSON strings as plain `string`),
 * so the {{variables}} and the plural forms are checked here.
 */

/** i18next plural suffixes: `items_one`, `items_other`... (CLDR categories). */
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;
const VARIABLE = /{{\s*([\w.]+)\s*(?:,[^}]*)?}}/g;

interface KeyInfo {
  /** Plural categories found for this key, e.g. ['one', 'other']; empty for a plain key. */
  plurals: Set<string>;
  /** {{variables}} used in any of its forms. */
  variables: Set<string>;
  /** Some form is an empty string. */
  hasEmpty: boolean;
}

/** Turns nested JSON into one entry per key, `{ a: { b_one, b_other } }` → `a.b`. */
function readKeys(tree: object, prefix = '', keys = new Map<string, KeyInfo>()) {
  for (const [name, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${name}` : name;
    if (typeof value === 'object' && value !== null) {
      readKeys(value as object, path, keys);
      continue;
    }
    if (typeof value !== 'string') throw new Error(`${path}: translations must be strings`);
    addForm(keys, path, value);
  }
  return keys;
}

/** Records one translated text under its key: `a.b_one` is a plural form of `a.b`. */
function addForm(keys: Map<string, KeyInfo>, path: string, text: string) {
  const plural = PLURAL_SUFFIX.exec(path);
  const key = plural ? path.slice(0, plural.index) : path;
  const info = keys.get(key) ?? { plurals: new Set(), variables: new Set(), hasEmpty: false };
  if (plural?.[1]) info.plurals.add(plural[1]);
  for (const match of text.matchAll(VARIABLE)) if (match[1]) info.variables.add(match[1]);
  if (text.trim() === '') info.hasEmpty = true;
  keys.set(key, info);
}

const sorted = (values: Iterable<string>) => [...values].sort();

describe.each(NAMESPACES)('namespace %s', (ns) => {
  const reference = readKeys(resources[DEFAULT_LANGUAGE][ns]);

  describe.each(SUPPORTED_LANGUAGES)('%s', (lng) => {
    const keys = readKeys(resources[lng][ns]);
    const categories = sorted(new Intl.PluralRules(lng).resolvedOptions().pluralCategories);

    it('has exactly the English keys', () => {
      expect(sorted(keys.keys())).toEqual(sorted(reference.keys()));
    });

    it('has no empty translation', () => {
      const empty = [...keys].filter(([, info]) => info.hasEmpty).map(([key]) => key);
      expect(empty).toEqual([]);
    });

    it('uses the same {{variables}} as English', () => {
      for (const [key, info] of keys) {
        const expected = reference.get(key)?.variables ?? new Set<string>();
        expect(sorted(info.variables), key).toEqual(sorted(expected));
      }
    });

    it(`has every plural form of ${lng} (${categories.join(', ')})`, () => {
      for (const [key, info] of keys) {
        const isPlural = info.plurals.size > 0 || (reference.get(key)?.plurals.size ?? 0) > 0;
        if (isPlural) expect(sorted(info.plurals), key).toEqual(categories);
      }
    });
  });
});

describe('errors namespace', () => {
  it.each(SUPPORTED_LANGUAGES)('%s translates every ErrorCode of the shared package', (lng) => {
    const keys = readKeys(resources[lng].errors);
    const missing = ErrorCodeSchema.options.filter((code) => !keys.has(code));
    expect(missing).toEqual([]);
  });
});
