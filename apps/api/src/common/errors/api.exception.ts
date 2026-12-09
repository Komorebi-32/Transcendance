import { HttpException } from '@nestjs/common';
import { ERROR_STATUS, type ErrorCode, type FieldError } from '@ft/shared';

/**
 * An error with an explicit code from the shared list. Owner: A (platform).
 *
 * Most of the time, NestJS's own exceptions are enough (`NotFoundException`…):
 * the filter picks the code from the HTTP status. Throw an ApiException when the
 * code matters, e.g. a specific code added to the list for your feature:
 *   throw new ApiException('conflict', 'Email already used');
 */
export class ApiException extends HttpException {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly details?: FieldError[],
  ) {
    super(message, ERROR_STATUS[code]);
  }
}
