import { useTranslation } from 'react-i18next';
import './spinner.css';

/**
 * Renders three bricks that light up in turn, while something loads.
 *
 * For a list, `Skeleton` is better: the page doesn't jump when the content arrives.
 */
export function Spinner() {
  const { t } = useTranslation();

  return (
    <div className="spinner" role="status">
      <span className="visually-hidden">{t('loading')}</span>
      <span className="spinner__brick" />
      <span className="spinner__brick" />
      <span className="spinner__brick" />
    </div>
  );
}
