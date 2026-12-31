import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiErrorSchema, ProfileSchema } from '@ft/shared';
import { configureApp } from '../../app.setup';
import { AppEventsService } from '../../common/events/app-events.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ProfilesController } from './profiles.controller';
import { ProfilesService } from './profiles.service';

/** HTTP tests of the profile routes, with in-memory data instead of Postgres. */

/** A whole row of `users`, private columns included. */
const ADA = {
  id: '0193b5d4-0000-7000-8000-00000000ada0',
  email: 'ada@example.com',
  passwordHash: 'secret-hash',
  displayName: 'Ada',
  bio: 'I collect old books.',
  avatarFileId: null as string | null,
};

/** An image and a PDF of Ada, and an image of another member. */
const ADA_IMAGE = {
  id: '0193b5d4-0000-7000-8000-0000000f0001',
  ownerId: ADA.id,
  mimeType: 'image/png',
};
const ADA_PDF = {
  ...ADA_IMAGE,
  id: '0193b5d4-0000-7000-8000-0000000f0002',
  mimeType: 'application/pdf',
};
const BAO_IMAGE = { ...ADA_IMAGE, id: '0193b5d4-0000-7000-8000-0000000f0003', ownerId: 'bao' };

/** Ada's row in the fake database: each test starts from ADA. */
let row = { ...ADA };

/** Like Prisma: gives the selected columns only, or the whole row without `select`. */
function pick(select?: object) {
  if (!select) return row;
  return Object.fromEntries(Object.entries(row).filter(([column]) => column in select));
}

const fakePrisma = {
  user: {
    findUnique: async (query: { where: { id?: string; email?: string }; select?: object }) =>
      query.where.id === ADA.id || query.where.email === ADA.email ? pick(query.select) : null,
    update: async (query: { data: object; select?: object }) => {
      row = { ...row, ...query.data };
      return pick(query.select);
    },
  },
  file: {
    findUnique: async ({ where }: { where: { id: string } }) =>
      [ADA_IMAGE, ADA_PDF, BAO_IMAGE].find((file) => file.id === where.id) ?? null,
  },
};

/** Remembers the announced events, instead of sending them to the listeners. */
const emit = vi.fn();

describe('/api/users', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ProfilesController],
      providers: [
        ProfilesService,
        { provide: PrismaService, useValue: fakePrisma },
        { provide: AppEventsService, useValue: { emit } },
      ],
    }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    configureApp(app); // the same /api prefix and error filter as main.ts
    await app.listen(0); // any free port
    url = `${await app.getUrl()}/api/users`;
  });

  afterAll(() => app.close());

  beforeEach(() => {
    row = { ...ADA };
    emit.mockClear();
  });

  const edit = (changes: object) =>
    fetch(`${url}/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });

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

  it("gives the member's own profile, without knowing their id", async () => {
    const res = await fetch(`${url}/me`);
    expect(ProfileSchema.parse(await res.json()).id).toBe(ADA.id);
  });

  it('changes only the fields sent, and gives the new profile', async () => {
    const res = await edit({ bio: '  I love maps.  ' });
    expect(res.status).toBe(200);
    expect(ProfileSchema.parse(await res.json())).toMatchObject({
      displayName: 'Ada',
      bio: 'I love maps.',
    });
  });

  it('sets the avatar, then removes it with null and announces the old picture', async () => {
    await edit({ avatarFileId: ADA_IMAGE.id });
    expect(row.avatarFileId).toBe(ADA_IMAGE.id);
    expect(emit).not.toHaveBeenCalled(); // no old picture yet
    await edit({ avatarFileId: null });
    expect(row.avatarFileId).toBeNull();
    expect(emit).toHaveBeenCalledWith('avatar.replaced', { oldFileId: ADA_IMAGE.id });
  });

  it('ignores the private columns: the email stays the same', async () => {
    await edit({ displayName: 'Ada L.', email: 'eve@example.com', passwordHash: 'hacked' });
    expect(row).toEqual({ ...ADA, displayName: 'Ada L.' });
  });

  it.each([
    ['an empty name', { displayName: ' ' }, 'displayName'],
    ['a name that is too long', { displayName: 'a'.repeat(51) }, 'displayName'],
    ['a bio that is too long', { bio: 'a'.repeat(281) }, 'bio'],
    ['a PDF as avatar', { avatarFileId: ADA_PDF.id }, 'avatarFileId'],
    ["another member's image", { avatarFileId: BAO_IMAGE.id }, 'avatarFileId'],
  ])('refuses %s, and changes nothing', async (_, changes, path) => {
    const res = await edit(changes);
    expect(res.status).toBe(400);
    expect(ApiErrorSchema.parse(await res.json()).details?.map((d) => d.path)).toEqual([path]);
    expect(row).toEqual(ADA);
  });
});
