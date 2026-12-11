import { loadRootEnv } from './common/env';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { APP_CONFIG, type AppConfig } from './common/config/app-config';

async function bootstrap(): Promise<void> {
  loadRootEnv(); // pnpm dev reads the root .env; in Docker there is none, compose sets the variables
  const app = await NestFactory.create(AppModule);
  configureApp(app); // /api prefix and the shared error format, as in the tests
  app.enableShutdownHooks();

  const config = app.get<AppConfig>(APP_CONFIG);
  await app.listen(config.apiPort);
}

void bootstrap();
