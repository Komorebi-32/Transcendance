import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { serviceWorker } from './service-worker/plugin';

export default defineConfig({
  plugins: [react(), serviceWorker()],
  server: {
    host: true,
    port: 5173,
    // Local dev without Docker: forward API calls to the NestJS dev server.
    proxy: {
      '/api': 'http://localhost:3000',
      // Socket.IO (group C): same API server, upgraded to a WebSocket
      '/socket.io': { target: 'http://localhost:3000', ws: true },
    },
  },
  test: {
    // Tests of data and plain functions need no browser. A test file that renders components
    // starts with `// @vitest-environment jsdom` (Testing Library).
    environment: 'node',
    setupFiles: ['./src/test-setup.ts'],
    // Vitest empties CSS files by default: the gallery test reads the real tokens.
    css: { include: [/\/tokens\.css/] },
  },
});
