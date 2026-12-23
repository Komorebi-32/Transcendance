import type { ComponentPropsWithRef } from 'react';
import { Icon, type IconName } from '../icons/Icon';
import './button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'accent';
export type ButtonSize = 'medium' | 'large';

/** The props shared by `Button` and `ButtonLink`: the look, not the element. */
export type ButtonLookProps = {
  /**
   * `primary`: the main action of the page. `secondary`: the other actions.
   * `accent`: a rare highlight.
   */
  variant?: ButtonVariant;
  /** `large` is for the welcome page's sign-up only. */
  size?: ButtonSize;
  /** An icon shown before the text. Decorative: the text says what the button does. */
  icon?: IconName;
};

/** Builds the class names of the button look, for `Button` and `ButtonLink`. */
export function buildButtonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  className: string | undefined,
) {
  return ['button', `button--${variant}`, `button--${size}`, className].filter(Boolean).join(' ');
}

type ButtonProps = ComponentPropsWithRef<'button'> & ButtonLookProps;

/**
 * Renders an action of the page with the toy brick look (Figma: Button).
 *
 * It takes every prop of a `<button>`. For an action that changes page, use `ButtonLink`.
 */
export function Button({
  variant = 'primary',
  size = 'medium',
  icon,
  type = 'button', // a button inside a form doesn't submit it by accident
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buildButtonClassName(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
