import { z } from 'zod';
import { databaseUrl } from '../env';

/**
 * Every environment variable the API reads, checked once at startup. Owner: A (platform).
 *
 * To add one: add it to EnvSchema and AppConfig below, and to .env.example with a
 * comment naming your group. Then inject the config where you need it:
 *   constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}
 */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  UPLOAD_DIR: z.string().min(1).default('uploads'),
});

export interface AppConfig {
  nodeEnv: z.infer<typeof EnvSchema>['NODE_ENV'];
  apiPort: number;
  databaseUrl: string;
  uploadDir: string;
}

/** The injection token: `@Inject(APP_CONFIG)`. */
export const APP_CONFIG = Symbol('APP_CONFIG');

/** Reads and checks the environment. Stops the API at startup with a clear list if anything is wrong. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const result = EnvSchema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid environment variables:\n${problems.join('\n')}`);
  }
  return {
    nodeEnv: result.data.NODE_ENV,
    apiPort: result.data.API_PORT,
    databaseUrl: databaseUrl(env),
    uploadDir: result.data.UPLOAD_DIR,
  };
}
