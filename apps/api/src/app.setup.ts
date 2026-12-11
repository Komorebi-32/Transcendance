import type { INestApplication } from '@nestjs/common';
import { API_PREFIX } from '@ft/shared';
import { ApiExceptionFilter } from './common/errors/api-exception.filter';

/**
 * Settings shared by the real server (main.ts) and the API tests, so tests run
 * the app exactly as it runs in production. Owner: A (platform).
 */
export function configureApp(app: INestApplication): void {
  // Every REST route lives under /api; the proxy forwards /api/* here (see infra/proxy).
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalFilters(new ApiExceptionFilter()); // every HTTP error in the shared ApiError format
}
