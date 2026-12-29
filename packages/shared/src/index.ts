// Public surface of the contract package. Every export here is a contract:
// changing one is a contract change (CONTRIBUTING §3.2).

export const APP_NAME = 'Showcase Room';
export const API_PREFIX = 'api';

export * from './common';
export * from './content/contents';
export * from './content/files';
export * from './enums';
export * from './errors';
export * from './health';
export * from './notes'; // EXAMPLE feature, temporary (adding-a-feature.md)
export * from './social/profiles';
export * from './ws-events';
