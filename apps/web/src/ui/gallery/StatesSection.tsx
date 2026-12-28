import { Skeleton } from '../skeleton/Skeleton';
import { GallerySection } from './GallerySection';

export function StatesSection() {
  return (
    <GallerySection title="States">
      <h3 className="gallery-section__subtitle">Skeleton</h3>
      <div className="gallery-grid">
        <Skeleton />
      </div>
    </GallerySection>
  );
}
