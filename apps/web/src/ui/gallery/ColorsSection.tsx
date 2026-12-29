import { GallerySection } from './GallerySection';
import { Token } from './Token';
import { colorGroups } from './tokens';

export function ColorsSection() {
  return (
    <GallerySection title="Colors">
      {colorGroups.map((group) => (
        <div key={group.title}>
          <h3 className="gallery-section__subtitle">{group.title}</h3>
          <ul className="gallery-grid">
            {group.tokens.map((name) => (
              <li key={name} className="gallery-card">
                <div className="gallery-swatch" style={{ background: `var(${name})` }} />
                <Token name={name} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </GallerySection>
  );
}
