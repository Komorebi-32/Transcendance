import { useState } from 'react';
import { Tag } from '../tag/Tag';

const SUGGESTED_TAGS = ['jazz', 'vinyl', 'saxophone'];

/** Tags that change state: click a suggested one to add it, and its cross to remove it. */
export function TagExample() {
  const [addedTags, setAddedTags] = useState(['jazz']);

  return (
    <div className="gallery-row gallery-row--wrap">
      {SUGGESTED_TAGS.map((tag) =>
        addedTags.includes(tag) ? (
          <Tag
            key={tag}
            label={tag}
            state="added"
            onRemove={() => setAddedTags(addedTags.filter((addedTag) => addedTag !== tag))}
          />
        ) : (
          <Tag
            key={tag}
            label={tag}
            state="suggested"
            onAdd={() => setAddedTags([...addedTags, tag])}
          />
        ),
      )}
    </div>
  );
}
