import { useTranslation } from 'react-i18next';
import './required-legend.css';

/** Renders the line that explains the required mark of the fields: "* Required fields". */
export function RequiredLegend() {
  const { t } = useTranslation();

  return (
    <p className="required-legend">
      {/* The same mark as the fields' (Field): hidden from screen readers there too */}
      <span className="required-legend__mark" aria-hidden="true">
        *
      </span>{' '}
      {t('ui.requiredFields')}
    </p>
  );
}
