import type { ChangeEventHandler, ComponentPropsWithRef } from 'react';
import './radio-group.css';

export type RadioOption = {
  value: string;
  /** Already translated. */
  label: string;
};

type RadioGroupProps = Omit<
  ComponentPropsWithRef<'fieldset'>,
  'children' | 'defaultValue' | 'name' | 'onChange'
> & {
  /** The question the options answer, already translated. Shown above them. */
  legend: string;
  /** Shared by the radios: it is what makes them one choice, and the key in `FormData`. */
  name: string;
  options: RadioOption[];
  /** The selected option, for a React state form (with `onChange`). */
  value?: string;
  /** The option selected at first, for a form read with `FormData`. */
  defaultValue?: string;
  /** Called with the event of the radio that gets selected: read `event.target.value`. */
  onChange?: ChangeEventHandler<HTMLInputElement>;
};

/** Compares an option with the selected one, or returns `undefined` when the page gives none. */
function isSelected(option: RadioOption, selectedValue: string | undefined) {
  return selectedValue === undefined ? undefined : option.value === selectedValue;
}

/**
 * Renders one choice among a few, with its legend (Figma: Radio).
 *
 * The radios are the browser's own, restyled: the arrow keys move the selection as usual.
 */
export function RadioGroup({
  legend,
  name,
  options,
  value,
  defaultValue,
  onChange,
  className,
  ...fieldsetProps
}: RadioGroupProps) {
  return (
    <fieldset className={['radio-group', className].filter(Boolean).join(' ')} {...fieldsetProps}>
      <legend className="radio-group__legend">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="radio-group__option">
          <input
            type="radio"
            className="radio-group__input"
            name={name}
            value={option.value}
            checked={isSelected(option, value)}
            defaultChecked={isSelected(option, defaultValue)}
            onChange={onChange}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
