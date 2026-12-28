import type { TFunction } from 'i18next';
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type RefObject,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  buildControlClassName,
  Field,
  type FieldCounter,
  type FieldElementProps,
} from '../field/Field';
import './text-area.css';

type TextAreaProps = FieldElementProps<'textarea'> & {
  /**
   * Shows a counter under the field: "140 characters left", then "12 characters too many"
   * in red. Typing is not blocked at the limit (unlike `maxLength`): the form's schema
   * refuses a text that is too long. The counter includes the spaces and line breaks at both
   * ends, which a schema with `.trim()` removes before it checks the length.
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
 * Tracks the length of an uncontrolled textarea, read from the element itself: React and the
 * browser also change its text without a change event.
 */
function useTypedLength(ref: RefObject<HTMLTextAreaElement | null>, defaultValue: unknown) {
  const [typedLength, setTypedLength] = useState(String(defaultValue ?? '').length);

  // Runs again with a new default value: React puts it in a box the member has not touched
  useEffect(() => {
    const textArea = ref.current;
    if (!textArea) return;
    const readLength = () => setTypedLength(textArea.value.length);
    // The event comes before the reset, which the page can still cancel: read just after it
    const readLengthAfterReset = () => setTimeout(readLength);

    readLength();
    const form = textArea.form;
    form?.addEventListener('reset', readLengthAfterReset);
    return () => form?.removeEventListener('reset', readLengthAfterReset);
  }, [ref, defaultValue]);

  return { typedLength, setTypedLength };
}

/**
 * Renders a multi-line field with its label above it (Figma: Text area).
 *
 * It takes the props of a `<textarea>`, controlled (`value`) or not (`defaultValue`).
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
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  // The component needs the element too: the page's own ref gets it from here
  useImperativeHandle<HTMLTextAreaElement | null, HTMLTextAreaElement | null>(
    ref,
    () => textAreaRef.current,
    [],
  );
  const { typedLength, setTypedLength } = useTypedLength(textAreaRef, textAreaProps.defaultValue);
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
          ref={textAreaRef}
          {...textAreaProps}
          {...control}
        />
      )}
    </Field>
  );
}
