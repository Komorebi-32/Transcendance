// Runs before every test file (vite.config.ts, `setupFiles`).
import '@testing-library/jest-dom/vitest'; // adds toBeInTheDocument, toHaveAttribute… to `expect`
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Testing Library unmounts what a test rendered only when test globals are on: here they are off.
afterEach(cleanup);
