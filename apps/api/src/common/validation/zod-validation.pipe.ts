import { Injectable, PipeTransform } from '@nestjs/common';
import type { FieldError } from '@ft/shared';
import type { z } from 'zod';
import { ApiException } from '../errors/api.exception';

/**
 * Checks a request body, query or route parameter with a Zod schema from @ft/shared.
 * Owner: A (platform).
 *
 *   @Body(new ZodValidationPipe(CreateRoomSchema)) body: CreateRoom
 *   @Query(new ZodValidationPipe(PageQuerySchema)) query: PageQuery
 *   @Param('id', new ZodValidationPipe(UuidSchema)) id: Uuid
 *
 * Valid: your handler receives the parsed value (defaults applied, "2" turned into 2…).
 * Invalid: a 400 `validation_failed` error with one `details` entry per invalid field.
 */
@Injectable()
export class ZodValidationPipe<T extends z.ZodType> implements PipeTransform<unknown, z.output<T>> {
  constructor(private readonly schema: T) {}

  transform(value: unknown): z.output<T> {
    const result = this.schema.safeParse(value);
    if (result.success) return result.data;

    const details: FieldError[] = result.error.issues.map((issue) => ({
      path: issue.path.map(String).join('.'),
      message: issue.message,
    }));
    throw new ApiException('validation_failed', 'Request is invalid', details);
  }
}
