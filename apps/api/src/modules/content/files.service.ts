import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Inject, Injectable } from '@nestjs/common';
import type {} from 'multer';
import type { Uuid } from '@ft/shared';
import { APP_CONFIG, type AppConfig } from '../../common/config/app-config';
import { ApiException } from '../../common/errors/api.exception';
import { PrismaService } from '../../common/prisma/prisma.service';

/** TEMPORARY until login exists: files belong to the demo member Ada (make seed). */
const DEMO_OWNER_EMAIL = 'ada@example.com';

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
    const owner = await this.demoMember();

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
    const viewer = await this.demoMember();
    const row = await this.prisma.file.findUnique({ where: { id } });
    if (!row) throw new ApiException('not_found', `File ${id} not found`);
    if (!(await this.canSee(viewer.id, row.ownerId))) {
      throw new ApiException('forbidden', 'The room showing this file is not visible to you');
    }

    // The path comes from the database, never from the request
    const content = await readFile(join(resolve(this.config.uploadDir), row.storagePath));
    return { mimeType: row.mimeType, content };
  }

  /** Deletes a file of the demo member: its row, then the file on disk. */
  async remove(id: Uuid): Promise<void> {
    const owner = await this.demoMember();
    const row = await this.prisma.file.findUnique({ where: { id } });
    if (!row) throw new ApiException('not_found', `File ${id} not found`);
    if (row.ownerId !== owner.id) {
      throw new ApiException('forbidden', 'Only the owner can delete this file');
    }

    await this.prisma.file.delete({ where: { id } });
    await rm(join(resolve(this.config.uploadDir), row.storagePath), { force: true });
  }

  /** TEMPORARY until login exists: the member who sends and sees files. */
  private async demoMember() {
    const member = await this.prisma.user.findUnique({ where: { email: DEMO_OWNER_EMAIL } });
    if (!member) throw new ApiException('internal', 'Demo member missing: run make seed');
    return member;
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
