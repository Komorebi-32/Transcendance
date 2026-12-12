import { useTranslation } from 'react-i18next';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { errorMessageKey } from '../api/api-error';
import { NotFoundPage } from './NotFoundPage';

/**
 * Shown when a page's loader or rendering throws. An API error shows its
 * translated message (errors:<code>); anything else shows errors:internal.
 * The details stay in the console for developers.
 */
export function RouteErrorPage() {
  const { t } = useTranslation(['common', 'errors']); // errors:<code> needs its namespace listed
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;

  return (
    <section>
      <h1>{t('errorPage.title')}</h1>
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
