import { createHash, randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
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
    const owner = await this.prisma.user.findUnique({ where: { email: DEMO_OWNER_EMAIL } });
    if (!owner) throw new ApiException('internal', 'Demo member missing: run make seed');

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
}
