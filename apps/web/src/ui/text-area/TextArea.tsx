import type { TFunction } from 'i18next';
import { useState, type ChangeEvent, type ComponentPropsWithRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  buildControlClassName,
  Field,
  type FieldCounter,
  type FieldTextProps,
} from '../field/Field';
import './text-area.css';

type TextAreaProps = ComponentPropsWithRef<'textarea'> &
  FieldTextProps & {
    /**
     * Shows a counter under the field: "140 characters left", then "12 characters too many"
     * in red. Typing is not blocked at the limit (unlike `maxLength`): the form's schema
     * refuses a text that is too long.
     */
    characterLimit?: number;
  };

/** Says how many characters are left, or how many are too many. */
function buildCounter(t: TFunction, length: number, characterLimit: number): FieldCounter {
  if (length > characterLimit) {
    return { text: t('ui.charactersOver', { count: length - characterLimit }), isOver: true };
  }
  return { text: t('ui.charactersLeft', { count: characterLimit - length }), isOver: false };
}

/**
 * Renders a multi-line field with its label above it (Figma: Text area).
 *
 * It takes every prop of a `<textarea>`, controlled (`value`) or not (`defaultValue`).
 * Uncontrolled, it counts the characters as the member types: after a `form.reset()`,
 * give it a new `key` so the counter starts again.
 */
export function TextArea({
  label,
  hint,
  error,
  characterLimit,
  className,
  onChange,
  ...textAreaProps
}: TextAreaProps) {
  const { t } = useTranslation();
  const [typedLength, setTypedLength] = useState(String(textAreaProps.defaultValue ?? '').length);
  const length =
    textAreaProps.value === undefined ? typedLength : String(textAreaProps.value).length;

  function countCharacters(event: ChangeEvent<HTMLTextAreaElement>) {
    setTypedLength(event.target.value.length);
    onChange?.(event);
  }

  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={textAreaProps.required}
      disabled={textAreaProps.disabled}
      counter={characterLimit === undefined ? undefined : buildCounter(t, length, characterLimit)}
    >
      {(control) => (
        <textarea
          className={buildControlClassName(className, 'text-area')}
          onChange={countCharacters}
          {...textAreaProps}
          {...control}
        />
      )}
    </Field>
  );
}
