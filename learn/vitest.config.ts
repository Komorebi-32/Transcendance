import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // From Module 05, exercises about types are checked by `*.test-d.ts` files:
    // Vitest runs the type checker on them instead of running them.
    typecheck: {
      enabled: true,
      include: ['**/*.test-d.ts'],
      tsconfig: './tsconfig.typecheck.json',
    },
  },
});
