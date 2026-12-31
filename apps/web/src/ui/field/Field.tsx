import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import './field.css';

/** What `Field` gives its control, to link it to the label, the hint, the error and the counter. */
export type FieldControlProps = {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
};

/** The character counter under a field. `isOver`: the text is past the limit, shown as an error. */
export type FieldCounter = { text: string; isOver: boolean };

/** The props a page gives to every field: `TextField`, `TextArea`, `Select`. */
export type FieldTextProps = {
  /** Already translated, like every text below. Always visible, above the field. */
  label: string;
  /** A help line under the field ("At least 8 characters"). */
  hint?: string;
  /** The message under the field, in red. The field is marked invalid while it is set. */
  error?: string;
};

/**
 * The props of a field: those of its HTML element, except the ones `Field` sets itself.
 * They are `never`, not only left out: TypeScript accepts any unknown JSX attribute with a hyphen.
 */
export type FieldElementProps<Tag extends 'input' | 'textarea' | 'select'> = Omit<
  ComponentPropsWithRef<Tag>,
  keyof FieldControlProps
> & { [Prop in keyof FieldControlProps]?: never } & FieldTextProps;

type FieldProps = FieldTextProps & {
  /** Shows the required mark; without it, the label says "(optional)". */
  required?: boolean;
  disabled?: boolean;
  counter?: FieldCounter;
  /** Renders the control (`<input>`, `<textarea>`, `<select>`) with the props it is given. */
  children: (control: FieldControlProps) => ReactNode;
};

type FieldMessagesProps = Pick<FieldProps, 'hint' | 'error' | 'counter'>;

/** Builds the props that link the control to its label and to the messages under it. */
function linkControl(id: string, { hint, error, counter }: FieldMessagesProps): FieldControlProps {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`, counter && `${id}-counter`]
    .filter(Boolean)
    .join(' ');
  const isInvalid = Boolean(error) || Boolean(counter?.isOver);
  return {
    id,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': isInvalid ? true : undefined,
  };
}

/** Renders the label, with the required mark or "(optional)". */
function FieldLabel({ id, label, required }: { id: string; label: string; required?: boolean }) {
  const { t } = useTranslation();

  return (
    <label className="field__label" htmlFor={id}>
      {label}
      {/* Hidden from screen readers: the control's `required` already says it */}
      {required ? (
        <span className="field__required" aria-hidden="true">
          *
        </span>
      ) : (
        <> {t('ui.optional')}</>
      )}
    </label>
  );
}

/**
 * Renders the hint, the error and the counter, with the ids `linkControl` points to.
 *
 * The error is an alert: screen readers say it when it appears, wherever the focus is.
 */
function FieldMessages({ id, hint, error, counter }: FieldMessagesProps & { id: string }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field__error" role="alert">
          {error}
        </p>
      )}
      {counter && (
        <p
          id={`${id}-counter`}
          className={counter.isOver ? 'field__counter field__counter--over' : 'field__counter'}
        >
          {counter.text}
        </p>
      )}
    </>
  );
}

/**
 * Renders the frame shared by every field: the label above it, the required mark or "(optional)",
 * then the hint, the error and the counter under it. It links them to the control for screen
 * readers, so `TextField`, `TextArea` and `Select` keep these rules in one place.
 */
export function Field({ label, required, disabled, children, ...messages }: FieldProps) {
  const id = useId();

  return (
    <div className={disabled ? 'field field--disabled' : 'field'}>
      <FieldLabel id={id} label={label} required={required} />
      {children(linkControl(id, messages))}
      <FieldMessages id={id} {...messages} />
    </div>
  );
}

/** Builds the class names of a control: the shared look, the control's own, then the page's. */
export function buildControlClassName(className: string | undefined, controlClassName?: string) {
  return ['field__control', controlClassName, className].filter(Boolean).join(' ');
}
