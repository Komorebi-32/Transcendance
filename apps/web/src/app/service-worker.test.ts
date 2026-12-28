// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerServiceWorker } from './service-worker';

const register = vi.fn(() => Promise.resolve());

/** jsdom has neither service workers nor windows of installed apps. */
function openSite({ installed }: { installed: boolean }) {
  vi.stubGlobal('matchMedia', () => ({ matches: installed }));
  Object.defineProperty(navigator, 'serviceWorker', { value: { register }, configurable: true });
}

describe('registerServiceWorker', () => {
  beforeEach(() => {
    register.mockClear();
    vi.stubEnv('PROD', true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('registers it in the installed app', () => {
    openSite({ installed: true });
    registerServiceWorker();
    expect(register).toHaveBeenCalledWith('/sw.js');
  });

  it('does nothing in a normal tab', () => {
    openSite({ installed: false });
    registerServiceWorker();
    expect(register).not.toHaveBeenCalled();
  });

  it('does nothing during development', () => {
    vi.stubEnv('PROD', false);
    openSite({ installed: true });
    registerServiceWorker();
    expect(register).not.toHaveBeenCalled();
  });
});
