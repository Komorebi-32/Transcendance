import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ApiErrorSchema } from '@ft/shared';
import { configureApp } from '../../app.setup';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ProfilesController } from './profiles.controller';
import { ProfilesService } from './profiles.service';

/** HTTP tests of GET /api/users/:id, with in-memory data instead of Postgres. */

/** A whole row of `users`, private columns included. */
const ADA = {
  id: '0193b5d4-0000-7000-8000-00000000ada0',
  email: 'ada@example.com',
  passwordHash: 'secret-hash',
  displayName: 'Ada',
  bio: 'I collect old books.',
  avatarFileId: null,
};

/** Like Prisma: gives the selected columns only, or the whole row without `select`. */
const fakePrisma = {
  user: {
    findUnique: async (query: { where: { id: string }; select?: object }) => {
      if (query.where.id !== ADA.id) return null;
      const { select } = query;
      if (!select) return ADA;
      return Object.fromEntries(Object.entries(ADA).filter(([column]) => column in select));
    },
  },
};

describe('GET /api/users/:id', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProfilesController],
      providers: [ProfilesService, { provide: PrismaService, useValue: fakePrisma }],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app); // the same /api prefix and error filter as main.ts
    await app.listen(0); // any free port
    url = `${await app.getUrl()}/api/users`;
  });

  afterAll(() => app.close());

  it('gives the public profile, without the email or the password hash', async () => {
    const res = await fetch(`${url}/${ADA.id}`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      id: ADA.id,
      displayName: 'Ada',
      bio: 'I collect old books.',
      avatarFileId: null,
    });
  });

  it.each([
    ['an unknown member', '0193b5d4-0000-7000-8000-00000000ffff', 404, 'not_found'],
    ['an id that is not a UUID', 'ada', 400, 'validation_failed'],
  ])('refuses %s', async (_, id, status, code) => {
    const res = await fetch(`${url}/${id}`);
    expect(res.status).toBe(status);
    expect(ApiErrorSchema.parse(await res.json()).code).toBe(code);
  });
});
