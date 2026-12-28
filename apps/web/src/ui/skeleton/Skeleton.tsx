import { useTranslation } from 'react-i18next';
import './skeleton.css';

type SkeletonProps = {
  /** How many rows to draw: about as many as the list usually has. */
  rowCount?: number;
};

/** Renders pale bricks in the shape of a list (a picture and two lines), while the list loads. */
export function Skeleton({ rowCount = 3 }: SkeletonProps) {
  const { t } = useTranslation();

  return (
    <div className="skeleton" role="status">
      <span className="visually-hidden">{t('loading')}</span>
      {Array.from({ length: rowCount }, (_, index) => (
        <div key={index} className="skeleton__row">
          <span className="skeleton__picture" />
          <span className="skeleton__lines">
            <span className="skeleton__line" />
            <span className="skeleton__line skeleton__line--short" />
          </span>
        </div>
      ))}
    </div>
  );
}
