import { GallerySection } from './GallerySection';
import { Token } from './Token';
import { shadows } from './tokens';

export function ShadowsSection() {
  return (
    <GallerySection title="Shadows">
      <ul className="gallery-grid">
        {shadows.map((name) => (
          <li key={name} className="gallery-card">
            <div className="gallery-box" style={{ boxShadow: `var(${name})` }} />
            <Token name={name} />
          </li>
        ))}
      </ul>
    </GallerySection>
  );
}
