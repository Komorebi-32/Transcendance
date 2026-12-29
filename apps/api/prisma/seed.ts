import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '../src/generated/prisma/client';
import { databaseUrl, loadRootEnv } from '../src/common/env';

/**
 * Demo data for local development: three members with their rooms, a few contents,
 * a friendship, a pending request and a short chat. Owner: A (platform).
 *
 * Run it with `make seed` while the database is up (`make db` or `make`).
 * The members have no password yet: logging in arrives with the auth module.
 */
loadRootEnv();
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl() }) });

/** A member with a public room: a book, an album and a meditation. */
const ADA = {
  email: 'ada@example.com',
  displayName: 'Ada',
  room: { create: { slug: 'ada', title: "Ada's room", visibility: 'public' } },
  contents: {
    create: [
      {
        type: 'book',
        title: 'The Left Hand of Darkness',
        creator: 'Ursula K. Le Guin',
        year: 1969,
        rating: 5,
        details: { pages: 304 },
        tags: { create: [{ tag: 'science fiction', source: 'user' }] },
      },
      {
        type: 'music',
        title: 'Kind of Blue',
        creator: 'Miles Davis',
        year: 1959,
        rating: 5,
        details: { kind: 'album' },
        tags: { create: [{ tag: 'jazz', source: 'user' }] },
      },
      {
        type: 'meditation',
        title: 'Morning body scan',
        rating: 4,
        details: { duration_min: 10, technique: 'body scan' },
      },
    ],
  },
} satisfies Prisma.UserCreateInput;

/** A member whose room only friends see: a painting and a game. */
const BAO = {
  email: 'bao@example.com',
  displayName: 'Bao',
  room: { create: { slug: 'bao', title: "Bao's studio", visibility: 'friends_only' } },
  contents: {
    create: [
      {
        type: 'painting',
        title: 'Harbour at dusk',
        creator: 'Bao',
        year: 2026,
        details: { medium: 'watercolour', width_cm: 30, height_cm: 40 },
        tags: {
          create: [
            { tag: 'harbour', source: 'user' },
            { tag: 'boat', source: 'ai', confidence: 0.92 },
          ],
        },
      },
      {
        type: 'game',
        title: 'Celeste',
        creator: 'Maddy Makes Games',
        year: 2018,
        rating: 5,
        details: { platform: 'PC', hours_played: 40 },
      },
    ],
  },
} satisfies Prisma.UserCreateInput;

/** A member with a private room: one movie. */
const CHLOE = {
  email: 'chloe@example.com',
  displayName: 'Chloé',
  room: { create: { slug: 'chloe', title: "Chloé's corner", visibility: 'private' } },
  contents: {
    create: [
      {
        type: 'movie',
        title: 'Spirited Away',
        creator: 'Hayao Miyazaki',
        year: 2001,
        rating: 5,
        details: { runtime_min: 125 },
        tags: { create: [{ tag: 'animation', source: 'user' }] },
      },
    ],
  },
} satisfies Prisma.UserCreateInput;

async function main(): Promise<void> {
  // Run it twice and nothing is duplicated
  if (await prisma.user.findUnique({ where: { email: ADA.email } })) {
    console.log('Demo data is already there. To start over: make clean, make, then make seed.');
    return;
  }

  // Nested writes: each member is created together with their room and contents
  const ada = await prisma.user.create({ data: ADA });
  const bao = await prisma.user.create({ data: BAO });
  const chloe = await prisma.user.create({ data: CHLOE });

  // Ada and Bao are friends; Chloé has asked Ada and is waiting for an answer
  await prisma.friendship.createMany({
    data: [
      { requesterId: ada.id, addresseeId: bao.id, status: 'accepted' },
      { requesterId: chloe.id, addresseeId: ada.id, status: 'pending' },
    ],
  });

  await prisma.message.createMany({
    data: [
      { senderId: ada.id, recipientId: bao.id, body: 'I love your harbour painting!' },
      { senderId: bao.id, recipientId: ada.id, body: 'Thanks! Have you finished your book?' },
    ],
  });

  console.log('Demo data added: Ada (public room), Bao (friends only), Chloé (private).');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
