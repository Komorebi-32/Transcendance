import { GallerySection } from './GallerySection';
import { Token } from './Token';
import { fontFamilies, textStyles } from './tokens';

const SAMPLE = 'The quick brown fox builds a room';

export function TextStylesSection() {
  return (
    <GallerySection title="Text styles">
      <h3 className="gallery-section__subtitle">Families</h3>
      <ul className="gallery-list">
        {fontFamilies.map((name) => (
          <li key={name} className="gallery-card">
            <p className="gallery-family" style={{ fontFamily: `var(${name})` }}>
              {SAMPLE}
            </p>
            <Token name={name} />
          </li>
        ))}
      </ul>
      <h3 className="gallery-section__subtitle">Styles</h3>
      <ul className="gallery-list">
        {textStyles.map((name) => (
          <li key={name} className="gallery-card">
            <p className="gallery-sample" style={{ font: `var(${name})` }}>
              {SAMPLE}
            </p>
            <Token name={name} />
          </li>
        ))}
      </ul>
    </GallerySection>
  );
}
