import 'i18next';
import type { resources } from './resources';

// Types every key from the English files: t('comon:title') or a key that
// doesn't exist fails `pnpm typecheck` instead of showing the raw key on screen.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['en'];
  }
}
