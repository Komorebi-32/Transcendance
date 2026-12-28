import { Button } from '../button/Button';
import { EmptyState } from '../empty-state/EmptyState';
import { ErrorState } from '../error-state/ErrorState';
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

      <h3 className="gallery-section__subtitle">EmptyState</h3>
      <div className="gallery-grid">
        <EmptyState
          icon="friends-and-chat"
          message="No content yet."
          action={<Button>Add one</Button>}
        />
        <EmptyState icon="search" message="Nothing matches your search." />
      </div>

      <h3 className="gallery-section__subtitle">ErrorState</h3>
      <ErrorState message="The list did not load. Check your connection." onRetry={() => {}} />
    </GallerySection>
  );
}
