import { useTranslation } from 'react-i18next';
import { Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { APP_NAME, HealthResponseSchema } from '@ft/shared';
import { api } from '../api/client';

/** Runs before the page shows. Leaving the page cancels the request (`request.signal`). */
export function homeLoader({ request }: LoaderFunctionArgs) {
  return api.get('/health', HealthResponseSchema, { signal: request.signal });
}

/**
 * Temporary home page: group B replaces it with the welcome page.
 * It shows the whole chain at work: route loader → API client → shared schema → i18n.
 * If the API fails, the loader throws and the route's error page shows instead.
 */
export function HomePage() {
  const { t } = useTranslation();
  const health = useLoaderData<typeof homeLoader>();

  return (
    <section>
      {/* The product name is a brand: the same in every language */}
      <h1>{APP_NAME}</h1>
      <p>{t('home.apiRunning', { version: health.version })}</p>
      <p>
        <Link to="/notes">{t('home.notesLink')}</Link>
      </p>
    </section>
  );
}
