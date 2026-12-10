import type { ApiError, ErrorCode } from '@ft/shared';

/**
 * The browser never reached the API: offline, DNS failure, proxy down.
 * Client-only: the API never sends it, so it is not in the shared ErrorCode.
 */
export const NETWORK_ERROR = 'network';
export type ClientErrorCode = ErrorCode | typeof NETWORK_ERROR;

/**
 * Every failed API call throws this, whatever went wrong, so a page needs
 * only one `catch` (or one route error page) to handle errors.
 */
export class ApiRequestError extends Error {
  /** The HTTP status, or 0 when the API was never reached. */
  readonly statusCode: number;
  readonly code: ClientErrorCode;
  /** Invalid fields, for `validation_failed`: show each message next to its field. */
  readonly details: ApiError['details'];

  constructor(error: Omit<ApiError, 'code'> & { code: ClientErrorCode }, options?: ErrorOptions) {
    super(error.message, options); // English, for developers: never shown as is
    this.name = 'ApiRequestError';
    this.statusCode = error.statusCode;
    this.code = error.code;
    this.details = error.details;
  }
}

/** The translation key to show for any error: `t(errorMessageKey(error))`. */
export function errorMessageKey(error: unknown): `errors:${ClientErrorCode}` {
  return error instanceof ApiRequestError ? `errors:${error.code}` : 'errors:internal';
}
