import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { readInitials } from './initials';
import './avatar.css';

export type AvatarSize = 'small' | 'medium' | 'large';

type AvatarProps = {
  /** The member's name: it gives the initials, and the text read by screen readers. */
  name: string;
  /** Without it, or when the picture doesn't load, the avatar shows the member's initials. */
  imageUrl?: string | null;
  /** Replaces the name for screen readers. Pass `""` when the name is already written next to it. */
  alt?: string;
  size?: AvatarSize;
  /** Shows the online dot. */
  isOnline?: boolean;
};

/** Renders a member's picture, or their initials on a colored brick (Figma: Avatar). */
export function Avatar({
  name,
  imageUrl,
  alt = name,
  size = 'medium',
  isOnline = false,
}: AvatarProps) {
  const { t } = useTranslation();
  // The address that failed, not a yes/no: a new picture is tried again.
  const [failedImageUrl, setFailedImageUrl] = useState<string>();

  return (
    <span className={`avatar avatar--${size}`}>
      {imageUrl && imageUrl !== failedImageUrl ? (
        <img
          className="avatar__picture"
          src={imageUrl}
          alt={alt}
          onError={() => setFailedImageUrl(imageUrl)}
        />
      ) : (
        <span {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}>
          {readInitials(name)}
        </span>
      )}
      {isOnline && <span className="avatar__online" role="img" aria-label={t('ui.online')} />}
    </span>
  );
}
