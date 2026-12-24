**English** · [Français](pwa.fr.md)

# Installable app and offline mode (PWA)

_Owner: Group A, Platform and data (Merve)_

Showcase Room is a Progressive Web App: members can install it, and the installed app opens without a connection.

## How it works

| File                                 | Role                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| `apps/web/public/manifest.json`      | Name, colors and icons: what the browser needs to install the site                |
| `apps/web/service-worker/sw.js`      | The service worker: keeps the app's files and answers when there is no connection |
| `apps/web/service-worker/plugin.ts`  | At the end of a build, writes `dist/sw.js` with the list of files and a version   |
| `apps/web/src/app/service-worker.ts` | Starts the service worker, in the installed app only                              |

What the service worker does with each request:

| Request                            | Answer                                                                  |
| ---------------------------------- | ----------------------------------------------------------------------- |
| A page                             | The network first, so the latest build. No connection: the copy we kept |
| A file of the app (JS, CSS, fonts) | The copy we kept. A changed file gets a new name, so it is never old    |
| `/api`, `/socket.io`, the rest     | Not touched and never kept: members' data stays on the server           |

A page that needs the API shows "No connection" with "Try again" (`RouteErrorPage`). You have nothing to do for your own pages, as long as they call the API with `api` in a loader.

## Decisions

- **Only in the installed app.** Chrome refuses a service worker when it doesn't trust the certificate, and prints an error in the console that no code can hide. In a normal tab we don't try, so the console stays empty.
- **Written by us, about 75 lines.** `vite-plugin-pwa` would add 250 packages and 3 security alerts.
- **Not in `pnpm dev`.** It would show old files while you code. Test it with `make`.

## Show it (evaluation)

**Before:** [trust the certificate](getting-started.md#trust-the-certificate) in the browser you will use, and check that the address bar doesn't say "Not secure".

1. Open https://localhost:8443 in Chrome and click the install button in the address bar. The app opens in its own window.
2. In that window, F12 → Application → Service workers shows `sw.js`, activated.
3. Run `make down`, then reload the app: it opens and says "No connection". Turning the Wi-Fi off is not enough, because the site runs on this computer.
4. Run `make`, wait until `make ps` shows the API healthy, and click "Try again".

## Troubleshooting

| You see                                    | Cause                                                        | Fix                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| No install button                          | Firefox on Linux doesn't offer it, nor does a private window | Use a normal Chrome window                                                                                      |
| No `sw.js` in the installed app            | This browser doesn't trust the certificate                   | [Trust the certificate](getting-started.md#trust-the-certificate): Chrome and Chromium each have their own list |
| Chrome's own error page without connection | The app was never opened while the site was running          | Open it once with the site running, then try again                                                              |
