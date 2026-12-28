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
 * The page owns the list of tags. A tag keeps the keyboard focus when its state changes. When a
 * tag leaves the page, or moves to another list, the page decides where the focus goes.
 */
export function Tag(props: TagProps) {
  const { t } = useTranslation();
  const { label, state } = props;
  const isAdded = state === 'added';

  // One <button> for both states: React keeps the element, so the focus stays on it
  return (
    <span className={`tag tag--${state}`}>
      {isAdded && label}
      <button
        type="button"
        className="tag__button"
        aria-label={t(isAdded ? 'ui.removeTag' : 'ui.addTag', { tag: label })}
        onClick={props.state === 'added' ? props.onRemove : props.onAdd}
      >
        {isAdded ? <Icon name="close" className="tag__cross" /> : `+ ${label}`}
      </button>
    </span>
  );
}
