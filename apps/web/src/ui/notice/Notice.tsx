import type { ReactNode } from 'react';
import './notice.css';

export type NoticeTone = 'info' | 'error';

type NoticeProps = {
  tone?: NoticeTone;
  /** The message, already translated. */
  children: ReactNode;
};

/**
 * Renders a short message in a box inside a page (Figma: Notice).
 *
 * An error is an alert: screen readers say it when it appears, wherever the focus is.
 */
export function Notice({ tone = 'info', children }: NoticeProps) {
  return (
    <div className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      {children}
    </div>
  );
}
