import type { ComponentPropsWithRef } from 'react';
import { buildControlClassName, Field, type FieldTextProps } from '../field/Field';
import { Icon } from '../icons/Icon';
import './select.css';

type SelectProps = ComponentPropsWithRef<'select'> & FieldTextProps;

/**
 * Renders a drop-down list with its label above it (Figma: Select). The options are its children:
 * `<option value="book">{t('…')}</option>`.
 *
 * It is the browser's own `<select>`, restyled: the open list is the browser's, so the keyboard
 * and phones work as usual. It takes every prop of a `<select>`.
 */
export function Select({ label, hint, error, className, ...selectProps }: SelectProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={selectProps.required}
      disabled={selectProps.disabled}
    >
      {(control) => (
        <span className="select">
          <select
            className={buildControlClassName(className, 'select__control')}
            {...selectProps}
            {...control}
          />
          <Icon name="chevron-down" className="select__chevron" />
        </span>
      )}
    </Field>
  );
}
