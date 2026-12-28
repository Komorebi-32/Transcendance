import { Avatar, type AvatarSize } from '../avatar/Avatar';
import pictureUrl from '../icons/friends-and-chat.png';
import { Notice } from '../notice/Notice';
import { GallerySection } from './GallerySection';

const avatarSizes: AvatarSize[] = ['small', 'medium', 'large'];

export function DisplaySection() {
  return (
    <GallerySection title="Display">
      <h3 className="gallery-section__subtitle">Avatar</h3>
      <ul className="gallery-list">
        {avatarSizes.map((size) => (
          <li key={size} className="gallery-row gallery-row--wrap">
            <code className="gallery-token gallery-token__name">{size}</code>
            <Avatar name="Alex Lopez" size={size} />
            <Avatar name="Alex Lopez" size={size} isOnline />
            <Avatar name="Alex Lopez" size={size} imageUrl={pictureUrl} />
            <Avatar name="Alex Lopez" size={size} imageUrl={pictureUrl} isOnline />
          </li>
        ))}
      </ul>

      <h3 className="gallery-section__subtitle">Notice</h3>
      <div className="gallery-grid">
        <Notice>Tags below were suggested from your picture. Keep the ones you like.</Notice>
        <Notice tone="error">The upload failed. Check your connection and try again.</Notice>
      </div>
    </GallerySection>
  );
}
