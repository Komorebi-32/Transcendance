import { Body, Controller, Post } from '@nestjs/common';
import { CreateContentSchema, type Content, type CreateContent } from '@ft/shared';
import { ZodValidationPipe } from '../../common/validation/zod-validation.pipe';
import { ContentsService } from './contents.service';

/**
 * The HTTP routes of contents, under /api/contents. The body is checked with the
 * shared schema first: an invalid one becomes a 400 validation_failed with the
 * field errors, and never reaches the service.
 */
@Controller('contents')
export class ContentsController {
  constructor(private readonly contents: ContentsService) {}

  @Post() // 201 Created by default
  create(@Body(new ZodValidationPipe(CreateContentSchema)) body: CreateContent): Promise<Content> {
    return this.contents.create(body);
  }
}
