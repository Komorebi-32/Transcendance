import type { ComponentPropsWithRef } from 'react';
import { Link } from 'react-router';
import { Icon } from '../icons/Icon';
import { buildButtonClassName, type ButtonLookProps } from './Button';

type ButtonLinkProps = ComponentPropsWithRef<typeof Link> & ButtonLookProps;

/**
 * Renders a link with the look of a `Button`, for an action that changes page ("Sign up").
 *
 * It stays a link: open in a new tab and the browser's link menu still work.
 * It takes every prop of React Router's `<Link>` (`to`, `replace`…).
 */
export function ButtonLink({
  variant = 'primary',
  size = 'medium',
  icon,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={buildButtonClassName(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </Link>
  );
}
