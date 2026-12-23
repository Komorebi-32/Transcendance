import type { ComponentPropsWithRef } from 'react';
import { Link } from 'react-router';
import { Icon } from '../icons/Icon';
import { buttonClassName, type ButtonLookProps } from './Button';

type Props = ComponentPropsWithRef<typeof Link> & ButtonLookProps;

/**
 * A link with the look of a `Button`, for an action that changes page ("Sign up").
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
}: Props) {
  return (
    <Link className={buttonClassName(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </Link>
  );
}
