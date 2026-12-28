/**
 * Registers the service worker that lets the installed app open without a connection.
 *
 * Installed app only: Chrome refuses a service worker when it doesn't trust the certificate, and
 * prints an error that no code can hide. In a normal tab, nothing is tried and nothing is printed.
 * Production only: it would serve old files during development.
 */
export function registerServiceWorker(): void {
  const isInstalled = window.matchMedia('(display-mode: standalone)').matches;
  if (!import.meta.env.PROD || !isInstalled || !('serviceWorker' in navigator)) return;
  // Refused: the app still works, only not offline. The browser prints the reason itself.
  navigator.serviceWorker.register('/sw.js').catch(() => undefined);
}
