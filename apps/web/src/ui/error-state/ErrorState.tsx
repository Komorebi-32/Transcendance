import { useTranslation } from 'react-i18next';
import { Button } from '../button/Button';
import { Notice } from '../notice/Notice';
import './error-state.css';

type ErrorStateProps = {
  /** What went wrong, already translated: `t(errorMessageKey(error))` for an API error. */
  message: string;
  /** Loads the content again. */
  onRetry: () => void;
};

/** Renders what a page shows when its content failed to load: the reason, and a retry button. */
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <div className="error-state">
      <Notice tone="error">{message}</Notice>
      <Button variant="secondary" onClick={onRetry}>
        {t('actions.retry')}
      </Button>
    </div>
  );
}
