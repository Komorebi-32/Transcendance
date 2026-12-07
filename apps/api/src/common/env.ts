import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Environment helpers for the API and the Prisma CLI. Owner: A (platform).
 *
 * Commands for the API run from `apps/api` (pnpm --filter does that), so the
 * root `.env` is two folders up. In Docker there is no `.env` file: compose
 * passes the variables directly.
 */
export function loadRootEnv(): void {
  const file = resolve(process.cwd(), '../../.env');
  // Variables already set (e.g. by Docker) win over the file
  if (existsSync(file)) process.loadEnvFile(file);
}

/**
 * The database connection string.
 * - In Docker, docker-compose.yml sets DATABASE_URL (host `db`).
 * - On your machine, it is built from the POSTGRES_* values in `.env`,
 *   on localhost and DB_PORT, where `make db` publishes Postgres.
 */
export function databaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  if (env.DATABASE_URL) return env.DATABASE_URL;

  const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB } = env;
  if (!POSTGRES_USER || !POSTGRES_PASSWORD || !POSTGRES_DB) {
    throw new Error(
      'Database settings missing: set POSTGRES_USER, POSTGRES_PASSWORD and POSTGRES_DB in .env (cp .env.example .env)',
    );
  }
  const user = encodeURIComponent(POSTGRES_USER);
  const password = encodeURIComponent(POSTGRES_PASSWORD);
  const port = env.DB_PORT ?? '5432';
  return `postgresql://${user}:${password}@localhost:${port}/${encodeURIComponent(POSTGRES_DB)}`;
}
