import type { ComponentPropsWithRef } from 'react';
import { Icon, type IconName } from '../icons/Icon';
import './icon-button.css';

type IconButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children' | 'aria-label'> & {
  icon: IconName;
  /** What the button does, already translated ("Notifications"). Screen readers read it. */
  label: string;
  /**
   * A count of unread items, shown in a badge (none when 0 or missing).
   * The badge is only seen: say the count in `label` too ("Notifications, 3 unread").
   */
  count?: number;
};

/** Renders a square 44 px button holding one icon (Figma: Icon button): the minimum touch target. */
export function IconButton({
  icon,
  label,
  count,
  type = 'button',
  className,
  ...rest
}: IconButtonProps) {
  const classes = ['icon-button', className].filter(Boolean).join(' ');

  return (
    <button type={type} className={classes} aria-label={label} {...rest}>
      <Icon name={icon} />
      {count !== undefined && count > 0 && (
        <span className="icon-button__badge" aria-hidden="true">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}
