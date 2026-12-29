import { GallerySection } from './GallerySection';
import { Token } from './Token';
import { spacings } from './tokens';

export function SpacingSection() {
  return (
    <GallerySection title="Spacing">
      <ul className="gallery-list">
        {spacings.map((name) => (
          <li key={name} className="gallery-row">
            <Token name={name} />
            <div className="gallery-bar" style={{ width: `var(${name})` }} />
          </li>
        ))}
      </ul>
    </GallerySection>
  );
}
