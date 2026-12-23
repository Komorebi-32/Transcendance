import type { ComponentPropsWithRef } from 'react';
import { Icon, type IconName } from '../icons/Icon';
import './icon-button.css';

type IconButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children' | 'aria-label'> & {
  icon: IconName;
  /** What the button does, already translated ("Notifications"). Screen readers read it. */
  label: string;
};

/** Renders a square 44 px button holding one icon (Figma: Icon button): the minimum touch target. */
export function IconButton({ icon, label, type = 'button', className, ...rest }: IconButtonProps) {
  const classes = ['icon-button', className].filter(Boolean).join(' ');

  return (
    <button type={type} className={classes} aria-label={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
