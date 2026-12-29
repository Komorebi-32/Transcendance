import { Icon, iconNames } from '../icons/Icon';
import { GallerySection } from './GallerySection';

export function IconsSection() {
  return (
    <GallerySection title="Icons">
      <ul className="gallery-grid">
        {iconNames.map((name) => (
          <li key={name} className="gallery-card">
            <div className="gallery-icons">
              <Icon name={name} />
              {/* The same icon in another color: single-color icons follow the text color */}
              <span className="gallery-icons__brand">
                <Icon name={name} />
              </span>
            </div>
            <code className="gallery-token__name">{name}</code>
          </li>
        ))}
      </ul>
    </GallerySection>
  );
}
