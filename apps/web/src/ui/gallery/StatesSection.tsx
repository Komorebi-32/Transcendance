import { Skeleton } from '../skeleton/Skeleton';
import { Spinner } from '../spinner/Spinner';
import { GallerySection } from './GallerySection';

export function StatesSection() {
  return (
    <GallerySection title="States">
      <h3 className="gallery-section__subtitle">Spinner and Skeleton</h3>
      <div className="gallery-grid">
        <Spinner />
        <Skeleton />
      </div>
    </GallerySection>
  );
}
