import { Injectable } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import type { AppEvents } from './app-events';

/**
 * Announces internal events, checked against the AppEvents map. Owner: A (platform).
 * Inject it in your service: `constructor(private readonly events: AppEventsService) {}`
 */
@Injectable()
export class AppEventsService {
  constructor(private readonly emitter: EventEmitter2) {}

  /** Announce a change. Call it only once the change is saved. */
  emit<K extends keyof AppEvents>(name: K, payload: AppEvents[K]): void {
    this.emitter.emit(name, payload);
  }
}

/**
 * Listens for an internal event. The handler's parameter must match the event's payload:
 *   @OnAppEvent('content.created')
 *   handleContentCreated(event: AppEvents['content.created']) { … }
 *
 * If a handler throws, the error is logged and stops there: the code that emitted the
 * event is not affected.
 */
export function OnAppEvent<K extends keyof AppEvents>(name: K) {
  return OnEvent(name) as (
    target: object,
    key: string | symbol,
    // Only the handler is checked: it may take the event's payload, or nothing
    descriptor: { value?: (event: AppEvents[K]) => unknown },
  ) => void;
}
