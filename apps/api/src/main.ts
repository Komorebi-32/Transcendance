import { loadRootEnv } from './common/env';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { API_PREFIX } from '@ft/shared';
import { AppModule } from './app.module';
import { ApiExceptionFilter } from './common/errors/api-exception.filter';

async function bootstrap(): Promise<void> {
  loadRootEnv(); // pnpm dev reads the root .env; in Docker there is none, compose sets the variables
  const app = await NestFactory.create(AppModule);
  // Every REST route lives under /api; the proxy forwards /api/* here (see infra/proxy).
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalFilters(new ApiExceptionFilter()); // every HTTP error in the shared ApiError format
  app.enableShutdownHooks();

  const port = Number(process.env.API_PORT ?? 3000);
  await app.listen(port);
}

void bootstrap();
