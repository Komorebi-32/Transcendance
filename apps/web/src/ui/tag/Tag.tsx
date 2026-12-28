import { useTranslation } from 'react-i18next';
import { Icon } from '../icons/Icon';
import './tag.css';

type TagProps = {
  /** The keyword itself ("jazz"). */
  label: string;
} & ({ state: 'suggested'; onAdd: () => void } | { state: 'added'; onRemove: () => void });

/**
 * Renders a keyword of a content (Figma: Tag): `suggested` is a button that adds it, `added` has
 * a button that removes it.
 *
 * The page owns the list of tags. The button that was pressed disappears with the change of
 * state, so the page also decides where the keyboard focus goes next.
 */
export function Tag(props: TagProps) {
  const { t } = useTranslation();
  const { label } = props;

  if (props.state === 'suggested') {
    return (
      <button
        type="button"
        className="tag tag--suggested"
        aria-label={t('ui.addTag', { tag: label })}
        onClick={props.onAdd}
      >
        <span>+</span>
        {label}
      </button>
    );
  }

  return (
    <span className="tag tag--added">
      {label}
      <button
        type="button"
        className="tag__remove"
        aria-label={t('ui.removeTag', { tag: label })}
        onClick={props.onRemove}
      >
        <Icon name="close" className="tag__cross" />
      </button>
    </span>
  );
}
