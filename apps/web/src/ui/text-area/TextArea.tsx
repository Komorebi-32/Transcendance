import type { TFunction } from 'i18next';
import {
  useCallback,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type Ref,
} from 'react';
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

/** Gives the element to the page's own ref too, whether it is a function or an object. */
function passToRef<Element>(ref: Ref<Element> | undefined, element: Element | null) {
  if (typeof ref === 'function') ref(element);
  else if (ref) ref.current = element;
}

/**
 * Renders a multi-line field with its label above it (Figma: Text area).
 *
 * It takes every prop of a `<textarea>`, controlled (`value`) or not (`defaultValue`).
 * Uncontrolled, it counts the characters as the member types, and again when its form is reset.
 */
export function TextArea({
  label,
  hint,
  error,
  characterLimit,
  className,
  onChange,
  ref,
  ...textAreaProps
}: TextAreaProps) {
  const { t } = useTranslation();
  const [typedLength, setTypedLength] = useState(String(textAreaProps.defaultValue ?? '').length);
  const length =
    textAreaProps.value === undefined ? typedLength : String(textAreaProps.value).length;

  // form.reset() empties the box without a change event: the form's own event says it
  const watchFormReset = useCallback(
    (textArea: HTMLTextAreaElement | null) => {
      if (!textArea) return;
      passToRef(ref, textArea);
      const form = textArea.form;
      const countDefaultValue = () => setTypedLength(textArea.defaultValue.length);
      form?.addEventListener('reset', countDefaultValue);
      return () => {
        form?.removeEventListener('reset', countDefaultValue);
        passToRef(ref, null);
      };
    },
    [ref],
  );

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
          ref={watchFormReset}
          {...textAreaProps}
          {...control}
        />
      )}
    </Field>
  );
}
