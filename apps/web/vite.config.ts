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
      // Socket.IO (group C): same API server, upgraded to a WebSocket
      '/socket.io': { target: 'http://localhost:3000', ws: true },
    },
  },
  test: {
    // No browser needed yet: tests check data and plain functions.
    // Switch a test file to jsdom when it renders components.
    environment: 'node',
    // Vitest empties CSS files by default: the gallery test reads the real tokens.
    css: { include: [/\/tokens\.css/] },
  },
});
