import { Global, Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppEventsService } from './app-events.service';

/** Global: every module can inject AppEventsService without importing this module. */
@Global()
@Module({
  imports: [EventEmitterModule.forRoot()],
  providers: [AppEventsService],
  exports: [AppEventsService],
})
export class AppEventsModule {}
