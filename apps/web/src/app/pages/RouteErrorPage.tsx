import { useTranslation } from 'react-i18next';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { ApiRequestError, errorMessageKey, NETWORK_ERROR } from '../api/api-error';
import { NotFoundPage } from './NotFoundPage';

/**
 * Shown when a page's loader or rendering throws. An API error shows its
 * translated message (errors:<code>); anything else shows errors:internal.
 * No connection (the installed app opens offline) has its own title.
 * The details stay in the console for developers.
 */
export function RouteErrorPage() {
  const { t } = useTranslation(['common', 'errors']); // errors:<code> needs its namespace listed
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;
  const isOffline = error instanceof ApiRequestError && error.code === NETWORK_ERROR;

  return (
    <section>
      <h1>{t(isOffline ? 'errorPage.offlineTitle' : 'errorPage.title')}</h1>
      <p>{t(errorMessageKey(error))}</p>
      <p>
        <button type="button" onClick={() => window.location.reload()}>
          {t('actions.retry')}
        </button>{' '}
        <Link to="/">{t('actions.backHome')}</Link>
      </p>
    </section>
  );
}
