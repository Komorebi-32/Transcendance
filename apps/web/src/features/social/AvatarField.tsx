import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Profile } from '@ft/shared';
import { deleteFile } from '../../app/api/files';
import { Avatar, Button, UploadField, type UploadOptions } from '../../ui';
import { uploadAvatar } from './profile.data';
import './avatar-field.css';

type AvatarFieldProps = {
  /** The saved profile: the avatar shown until the member chooses another one. */
  profile: Profile;
  /** Called when an upload starts and ends, so the form can wait for it. */
  onUploadingChange: (isUploading: boolean) => void;
};

/** Renders the avatar, with a button to remove it and a field to replace it. Saved with the form. */
export function AvatarField({ profile, onUploadingChange }: AvatarFieldProps) {
  const { t } = useTranslation('social');
  const [avatarFileId, setAvatarFileId] = useState(profile.avatarFileId);
  const isSavedAvatar = avatarFileId !== null && avatarFileId === profile.avatarFileId;

  async function upload(file: File, options: UploadOptions) {
    onUploadingChange(true);
    try {
      return await uploadAvatar(file, options);
    } finally {
      onUploadingChange(false);
    }
  }

  return (
    <>
      <div className="avatar-field">
        <Avatar
          name={profile.displayName}
          imageUrl={avatarFileId && `/api/files/${avatarFileId}`}
          size="large"
        />
        {/* A picture just uploaded has its own Remove button, in the upload field */}
        {isSavedAvatar && (
          <Button variant="secondary" onClick={() => setAvatarFileId(null)}>
            {t('editProfile.avatar.remove')}
          </Button>
        )}
      </div>
      <UploadField
        label={t('editProfile.avatar.label')}
        hint={t('editProfile.avatar.hint')}
        accept="image/png,image/jpeg"
        upload={upload}
        remove={deleteFile}
        onChange={(fileId) => setAvatarFileId(fileId ?? profile.avatarFileId)}
      />
      <input type="hidden" name="avatarFileId" value={avatarFileId ?? ''} />
    </>
  );
}
