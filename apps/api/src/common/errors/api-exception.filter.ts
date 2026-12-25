import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { ERROR_STATUS, ErrorCodeSchema, type ApiError, type ErrorCode } from '@ft/shared';
import type { Response } from 'express';
import { ApiException } from './api.exception';

/** The default code for each HTTP status: the first code in the shared list that uses it. */
const CODE_BY_STATUS = new Map<number, ErrorCode>();
for (const code of ErrorCodeSchema.options) {
  if (!CODE_BY_STATUS.has(ERROR_STATUS[code])) CODE_BY_STATUS.set(ERROR_STATUS[code], code);
}

/**
 * Turns every error thrown while handling an HTTP request into the shared ApiError
 * shape (packages/shared/src/errors.ts). Owner: A (platform). Registered in main.ts.
 *
 * - ApiException: its own code, message and details
 * - NestJS's 4xx exceptions (NotFoundException…): the code that goes with the status
 * - anything else: 500 `internal`, with nothing about the real error
 *
 * Every 5xx is our fault, so it goes to the server log. A 4xx is the client's: not logged.
 */

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost): void {
    const body = this.toApiError(exception);
    if (body.statusCode >= 500) this.log(exception);
    host.switchToHttp().getResponse<Response>().status(body.statusCode).json(body);
  }

  private toApiError(exception: unknown): ApiError {
    if (exception instanceof ApiException) {
      return {
        statusCode: exception.getStatus(),
        code: exception.code,
        message: exception.message,
        ...(exception.details && { details: exception.details }),
      };
    }

    const status = statusOf(exception);
    if (status !== undefined && status < 500) {
      return {
        statusCode: status,
        // A 4xx status with no code of its own in the list is still the client's mistake
        code: CODE_BY_STATUS.get(status) ?? 'validation_failed',
        message: exception instanceof Error ? exception.message : 'Request failed',
      };
    }

    // Unexpected: tell the client nothing about the internals
    return { statusCode: 500, code: 'internal', message: 'Internal server error' };
  }

  private log(exception: unknown): void {
    this.logger.error(
      exception instanceof Error ? (exception.stack ?? exception.message) : exception,
    );
  }
}

/**
 * The HTTP status of a known error: NestJS exceptions, and the errors that Express's
 * body parser throws before NestJS sees the request (e.g. malformed JSON, body too large).
 */
function statusOf(exception: unknown): number | undefined {
  if (exception instanceof HttpException) return exception.getStatus();
  if (
    exception instanceof Error &&
    'status' in exception &&
    typeof exception.status === 'number' &&
    'expose' in exception &&
    exception.expose === true
  ) {
    return exception.status;
  }
  return undefined;
}
