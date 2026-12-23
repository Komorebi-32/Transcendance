import type { ComponentPropsWithRef } from 'react';
import { buildControlClassName, Field, type FieldTextProps } from '../field/Field';

type TextFieldProps = ComponentPropsWithRef<'input'> & FieldTextProps;

/**
 * Renders a one-line field with its label above it (Figma: Text field).
 *
 * It takes every prop of an `<input>`: `value` and `onChange` for a React state form,
 * or `name` and `defaultValue` for a form read with `FormData`.
 */
export function TextField({ label, hint, error, className, ...inputProps }: TextFieldProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={inputProps.required}
      disabled={inputProps.disabled}
    >
      {(control) => (
        <input className={buildControlClassName(className)} {...inputProps} {...control} />
      )}
    </Field>
  );
}
