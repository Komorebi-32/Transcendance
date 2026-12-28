import type { ReactNode } from 'react';
import { Icon, type IconName } from '../icons/Icon';
import './empty-state.css';

type EmptyStateProps = {
  /** Decorative: the message says everything. */
  icon: IconName;
  /** Why there is nothing here, already translated ("No content yet."). */
  message: string;
  /** What the member can do about it: a `Button` or a `ButtonLink`. */
  action?: ReactNode;
};

/** Renders what a list shows when it loaded fine but has nothing in it. */
export function EmptyState({ icon, message, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <Icon name={icon} />
      <p className="empty-state__message">{message}</p>
      {action}
    </div>
  );
}
