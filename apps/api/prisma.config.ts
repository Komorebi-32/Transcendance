import { defineConfig } from 'prisma/config';
import { databaseUrl, loadRootEnv } from './src/common/env';

// The Prisma CLI reads the database settings from the root .env (or from Docker)
loadRootEnv();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: databaseUrl(),
  },
});
