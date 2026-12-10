import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Local dev without Docker: forward API calls to the NestJS dev server.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    // No browser needed yet: tests check data and plain functions.
    // Switch a test file to jsdom when it renders components.
    environment: 'node',
  },
});
