import { Logger, type ArgumentsHost } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiException } from './api.exception';
import { ApiExceptionFilter } from './api-exception.filter';

/** Sends an error through the filter, and returns what the client receives. */
function answerTo(exception: unknown) {
  const json = vi.fn();
  const response = { status: () => ({ json }) };
  const host = { switchToHttp: () => ({ getResponse: () => response }) };
  new ApiExceptionFilter().catch(exception, host as unknown as ArgumentsHost);
  return json.mock.calls[0]?.[0];
}

describe('ApiExceptionFilter', () => {
  const log = vi.spyOn(Logger.prototype, 'error');

  beforeEach(() => {
    // Empty: the expected errors don't fill the test output
    log.mockReset().mockImplementation(() => undefined);
  });

  it('logs our own 500 errors', () => {
    const answer = answerTo(new ApiException('internal', 'Demo member missing'));
    expect(answer).toMatchObject({ statusCode: 500, code: 'internal' });
    expect(log).toHaveBeenCalledWith(expect.stringContaining('Demo member missing'));
  });

  it("doesn't log the client's mistakes", () => {
    const answer = answerTo(new ApiException('not_found', 'No such note'));
    expect(answer).toMatchObject({ statusCode: 404, code: 'not_found' });
    expect(log).not.toHaveBeenCalled();
  });

  it('logs an unexpected error and hides it from the client', () => {
    const answer = answerTo(new Error('password=secret'));
    expect(answer).toEqual({
      statusCode: 500,
      code: 'internal',
      message: 'Internal server error',
    });
    expect(log).toHaveBeenCalledWith(expect.stringContaining('password=secret'));
  });
});
