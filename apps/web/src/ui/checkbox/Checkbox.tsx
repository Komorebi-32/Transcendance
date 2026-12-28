import type { ComponentPropsWithRef } from 'react';
import { Icon } from '../icons/Icon';
import './checkbox.css';

type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'children'> & {
  /** What the member accepts or turns on, already translated. Shown on the right of the box. */
  label: string;
};

/**
 * Renders a yes/no choice with its label (Figma: Checkbox).
 *
 * It takes the props of an `<input>`: `checked` and `onChange` for a React state form, or `name`
 * and `defaultChecked` for a form read with `FormData`, where an unchecked box is absent.
 */
export function Checkbox({ label, className, ...inputProps }: CheckboxProps) {
  return (
    <label className={['checkbox', className].filter(Boolean).join(' ')}>
      <span className="checkbox__box">
        <input {...inputProps} type="checkbox" className="checkbox__input" />
        <Icon name="check" className="checkbox__mark" />
      </span>
      {label}
    </label>
  );
}
