import type { TFunction } from 'i18next';
import type { z } from 'zod';

/**
 * The message of a failed check, in the member's language. Owner: Merve (platform).
 * i18n.ts gives it to Zod (`z.config({ customError })`), so every schema checked in
 * the web app, shared ones included, explains itself with these texts. A schema can
 * still set its own message for one field: `z.string().min(8, { error: '…' })`.
 */
export function validationMessage(t: TFunction<'common'>, issue: z.core.$ZodRawIssue): string {
  switch (issue.code) {
    case 'too_small':
      if (issue.origin === 'string') {
        const min = Number(issue.minimum);
        return min <= 1 ? t('validation.required') : t('validation.tooShort', { count: min });
      }
      return t('validation.invalid');
    case 'too_big':
      if (issue.origin === 'string')
        return t('validation.tooLong', { count: Number(issue.maximum) });
      return t('validation.invalid');
    case 'invalid_type':
      // A missing field arrives as undefined (JSON) or null (an empty form field)
      return issue.input == null ? t('validation.required') : t('validation.invalid');
    case 'invalid_format':
      return t('validation.invalidFormat');
    default:
      return t('validation.invalid');
  }
}
