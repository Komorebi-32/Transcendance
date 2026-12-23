import { GallerySection } from './GallerySection';
import { Token } from './Token';
import { radii } from './tokens';

export function RadiusSection() {
  return (
    <GallerySection title="Radius">
      <ul className="gallery-grid">
        {radii.map((name) => (
          <li key={name} className="gallery-card">
            <div className="gallery-box" style={{ borderRadius: `var(${name})` }} />
            <Token name={name} />
          </li>
        ))}
      </ul>
    </GallerySection>
  );
}
