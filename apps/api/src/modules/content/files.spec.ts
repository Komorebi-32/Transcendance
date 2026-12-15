import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ApiErrorSchema, FILE_MAX_SIZE, UploadedFileSchema } from '@ft/shared';
import { configureApp } from '../../app.setup';
import { APP_CONFIG } from '../../common/config/app-config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';

/**
 * HTTP tests of POST /api/files. The real controller, upload limits and error filter
 * run; the database is replaced by an in-memory list and the files go to a
 * temporary folder, so the tests need no Postgres.
 */

/** The demo member who owns the files until login exists. */
const ADA = { id: '0193b5d4-0000-7000-8000-00000000ada0', email: 'ada@example.com' };

/** One row of the files table, as the service writes it. */
interface FileRow {
  id: string;
  ownerId: string;
  mimeType: string;
  size: number;
  storagePath: string;
  checksum: string;
}

/** The few Prisma calls the files service makes, on an array. */
function fakePrisma(rows: FileRow[]) {
  return {
    user: {
      findUnique: async ({ where }: { where: { email: string } }) =>
        where.email === ADA.email ? ADA : null,
    },
    file: {
      create: async ({ data }: { data: Omit<FileRow, 'id'> }) => {
        const row = { id: crypto.randomUUID(), ...data };
        rows.push(row);
        return row;
      },
    },
  };
}

/** A real 1×1 PNG image: the API reads the content, not the name. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

/** The start of a GIF image: a type the API refuses. */
const GIF = Buffer.from('GIF89a\x01\x00\x01\x00\x00\x00\x00;', 'latin1');

describe('/api/files', () => {
  let app: INestApplication;
  let url: string;
  let dir: string;
  const rows: FileRow[] = [];

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'uploads-test-'));
    const moduleRef = await Test.createTestingModule({
      controllers: [FilesController],
      providers: [
        FilesService,
        { provide: PrismaService, useValue: fakePrisma(rows) },
        { provide: APP_CONFIG, useValue: { uploadDir: dir } },
      ],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app); // the same /api prefix and error filter as main.ts
    await app.listen(0); // any free port
    url = `${await app.getUrl()}/api/files`;
  });

  afterAll(async () => {
    await app.close();
    await rm(dir, { recursive: true, force: true });
  });

  beforeEach(async () => {
    rows.splice(0, rows.length);
    await rm(dir, { recursive: true, force: true });
  });

  /** Sends one file the way the upload field does: a form with a "file" part. */
  const upload = (bytes: Buffer, type: string, name: string) => {
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(bytes)], { type }), name);
    return fetch(url, { method: 'POST', body: form });
  };

  it('stores a PNG under a generated name and returns its id', async () => {
    const res = await upload(PNG, 'image/png', 'photo.png');
    expect(res.status).toBe(201);
    const { id } = UploadedFileSchema.parse(await res.json());
    expect(rows).toEqual([
      expect.objectContaining({ id, ownerId: ADA.id, mimeType: 'image/png', size: PNG.length }),
    ]);
    const [row] = rows;
    expect(row?.storagePath).not.toContain('photo');
    expect(await readFile(join(dir, row?.storagePath ?? ''))).toEqual(PNG);
  });

  it('refuses a file over the size limit with a 413, and saves nothing', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(FILE_MAX_SIZE)]);
    const res = await upload(big, 'image/png', 'big.png');
    expect(res.status).toBe(413);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('payload_too_large');
    expect(rows).toHaveLength(0);
  });

  it('refuses a GIF renamed as a PNG with a 415, and saves nothing', async () => {
    const res = await upload(GIF, 'image/png', 'fake.png');
    expect(res.status).toBe(415);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe('unsupported_media_type');
    expect(rows).toHaveLength(0);
    expect(await readdir(dir).catch(() => [])).toEqual([]);
  });
});
