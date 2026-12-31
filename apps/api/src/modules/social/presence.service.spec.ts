import { describe, expect, it, vi } from 'vitest';
import { PresenceService } from './presence.service';

describe('PresenceService', () => {
  const friendships = { getFriendIds: vi.fn() };

  it('keeps a member online until the last connection closes', () => {
    const presence = new PresenceService(friendships as any);

    expect(presence.add('ada', 'tab1')).toBe(true);
    expect(presence.add('ada', 'tab2')).toBe(false);

    expect(presence.remove('ada', 'tab1')).toBe(false);
    expect(presence.isOnline('ada')).toBe(true);

    expect(presence.remove('ada', 'tab2')).toBe(true);
    expect(presence.isOnline('ada')).toBe(false);
  });
});
