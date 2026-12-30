import { Injectable } from '@nestjs/common';
import { ContentSchema, type Content, type CreateContent, type Uuid } from '@ft/shared';
import { ApiException } from '../../common/errors/api.exception';
import { AppEventsService } from '../../common/events/app-events.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import type { Content as ContentRow } from '../../generated/prisma/client';
import { findDemoMember } from '../../common/demo-member';

/**
 * Saves the contents of a room in the contents table. The controller has already
 * checked the body with CreateContentSchema.
 */
@Injectable()
export class ContentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: AppEventsService,
  ) {}

  /** Saves a content of the demo member, then announces it to the other modules. */
  async create(body: CreateContent): Promise<Content> {
    const owner = await findDemoMember(this.prisma);
    if (body.fileId) await this.checkFileOwner(body.fileId, owner.id);
    const room = await this.prisma.room.findUnique({ where: { ownerId: owner.id } });
    if (!room) throw new ApiException('internal', 'Demo room missing: run make seed');

    const row = await this.prisma.content.create({ data: { ...body, ownerId: owner.id } });
    this.events.emit('content.created', { content: row, roomId: room.id, ownerId: owner.id }); // only once it is saved
    return toContent(row);
  }

  /** A content can only show a file of its own owner (database_schema.md). */
  private async checkFileOwner(fileId: Uuid, ownerId: string): Promise<void> {
    const file = await this.prisma.file.findUnique({ where: { id: fileId } });
    if (file?.ownerId !== ownerId) {
      throw new ApiException('validation_failed', 'Request is invalid', [
        { path: 'fileId', message: 'Not one of your files' },
      ]);
    }
  }
}

/**
 * Database row → API shape, checked by ContentSchema: the dates become ISO strings
 * (decision 0003) and details gets the fields of the content's type.
 */
function toContent(row: ContentRow): Content {
  return ContentSchema.parse({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}
