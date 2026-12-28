import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '../icon-button/IconButton';

const TOAST_DURATION_MS = 6000;

type ToastProps = {
  message: string;
  /** Must keep the same identity between renders: a new one restarts the countdown. */
  onClose: () => void;
};

/**
 * Renders one toast, which closes by itself after a few seconds.
 *
 * It stays while the pointer or the focus is on it, so nobody loses it while reading it or
 * reaching for its button (WCAG 2.2.1). The countdown then starts again from the beginning.
 */
export function Toast({ message, onClose }: ToastProps) {
  const { t } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isPaused = isHovered || isFocused;

  useEffect(() => {
    if (isPaused) return;
    const timer = setTimeout(onClose, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isPaused, onClose]);

  return (
    <div
      className="toast"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
    >
      <p className="toast__message">{message}</p>
      <IconButton icon="close" label={t('ui.close')} onClick={onClose} />
    </div>
  );
}
