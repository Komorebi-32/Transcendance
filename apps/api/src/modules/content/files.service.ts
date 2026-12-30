import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Inject, Injectable } from '@nestjs/common';
import type {} from 'multer';
import type { Uuid } from '@ft/shared';
import { APP_CONFIG, type AppConfig } from '../../common/config/app-config';
import { ApiException } from '../../common/errors/api.exception';
import type { AppEvents } from '../../common/events/app-events';
import { OnAppEvent } from '../../common/events/app-events.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { findDemoMember } from '../../common/demo-member';

/**
 * Stores uploaded files on disk, outside the web root, and records them in the files table.
 * The controller has already checked the type and the size.
 */
@Injectable()
export class FilesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  /** Saves the file under a generated name and returns its id. */
  async create(file: Express.Multer.File): Promise<{ id: Uuid }> {
    const owner = await findDemoMember(this.prisma);

    const name = randomUUID();
    const dir = resolve(this.config.uploadDir);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, name), file.buffer);

    try {
      const row = await this.prisma.file.create({
        data: {
          ownerId: owner.id,
          mimeType: file.mimetype,
          size: file.size,
          storagePath: name,
          checksum: createHash('sha256').update(file.buffer).digest('hex'),
        },
      });
      return { id: row.id };
    } catch (error) {
      await rm(join(dir, name), { force: true });
      throw error;
    }
  }

  /** Reads a file the demo member may see, with its type. */
  async get(id: Uuid): Promise<{ mimeType: string; content: Buffer }> {
    const viewer = await findDemoMember(this.prisma);
    const row = await this.prisma.file.findUnique({ where: { id } });
    if (!row) throw new ApiException('not_found', `File ${id} not found`);
    if (!(await this.isAvatar(id)) && !(await this.canSee(viewer.id, row.ownerId))) {
      throw new ApiException('forbidden', 'The room showing this file is not visible to you');
    }

    // The path comes from the database, never from the request
    const content = await readFile(join(resolve(this.config.uploadDir), row.storagePath));
    return { mimeType: row.mimeType, content };
  }

  /** Deletes a file of the demo member: its row, then the file on disk. */
  async remove(id: Uuid): Promise<void> {
    const owner = await findDemoMember(this.prisma);
    const row = await this.prisma.file.findUnique({ where: { id } });
    if (!row) throw new ApiException('not_found', `File ${id} not found`);
    if (row.ownerId !== owner.id) {
      throw new ApiException('forbidden', 'Only the owner can delete this file');
    }

    await this.prisma.file.delete({ where: { id } });
    await rm(join(resolve(this.config.uploadDir), row.storagePath), { force: true });
  }

  /** Deletes a former avatar, unless a content shows the same file. */
  @OnAppEvent('avatar.replaced')
  async removeOldAvatar({ oldFileId }: AppEvents['avatar.replaced']): Promise<void> {
    const contentCount = await this.prisma.content.count({ where: { fileId: oldFileId } });
    if (contentCount === 0) await this.remove(oldFileId);
  }

  /** An avatar is part of the public profile: everyone sees it, whatever the room. */
  private async isAvatar(id: Uuid): Promise<boolean> {
    return (await this.prisma.user.count({ where: { avatarFileId: id } })) > 0;
  }

  /** A file follows the visibility of its owner's room (database_schema.md). */
  private async canSee(viewerId: string, ownerId: string): Promise<boolean> {
    if (viewerId === ownerId) return true;
    const room = await this.prisma.room.findUnique({ where: { ownerId } });
    if (room?.visibility === 'public') return true;
    if (room?.visibility !== 'friends_only') return false;
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        status: 'accepted',
        OR: [
          { requesterId: viewerId, addresseeId: ownerId },
          { requesterId: ownerId, addresseeId: viewerId },
        ],
      },
    });
    return friendship !== null;
  }
}
