import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // NestJS finds what to inject from decorator metadata. Vitest's default compiler
  // (esbuild) doesn't emit it, so SWC compiles the TypeScript instead.
  plugins: [swc.vite()],
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'], // *.spec.ts files stay out of the build (tsconfig.build.json)
  },
});
