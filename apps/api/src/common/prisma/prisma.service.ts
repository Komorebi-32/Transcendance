import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';
import { APP_CONFIG, type AppConfig } from '../config/app-config';

/**
 * The database client for every module. Owner: A (platform).
 * Inject it in your service: `constructor(private readonly prisma: PrismaService) {}`
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    // Prisma 7 talks to Postgres through a driver adapter
    super({ adapter: new PrismaPg({ connectionString: config.databaseUrl }) });
  }

  // Connect at startup, so a wrong DATABASE_URL fails immediately, not on the first request
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
