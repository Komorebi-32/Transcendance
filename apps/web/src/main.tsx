import './i18n/i18n'; // first: translations must be ready before any component renders
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { router } from './app/router';
import { registerServiceWorker } from './app/service-worker';
import { ToastProvider } from './ui';
import './ui/global.css'; // fonts, design tokens and page defaults

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in index.html');

createRoot(root).render(
  <StrictMode>
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  </StrictMode>,
);

registerServiceWorker();
