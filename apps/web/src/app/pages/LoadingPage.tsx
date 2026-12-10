import { useTranslation } from 'react-i18next';

/** Shown while the first page loads its data. `role="status"` lets screen readers announce it. */
export function LoadingPage() {
  const { t } = useTranslation();
  return <p role="status">{t('loading')}</p>;
}
