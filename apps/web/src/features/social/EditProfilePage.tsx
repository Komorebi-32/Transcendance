import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, useActionData, useLoaderData, useNavigation } from 'react-router';
import { BIO_MAX_LENGTH } from '@ft/shared';
import { Button, FormCard, Notice, RequiredLegend, TextArea, TextField } from '../../ui';
import { AvatarField } from './AvatarField';
import type { editProfileAction, editProfileLoader } from './profile.data';

/** Edit your own profile: avatar, display name and bio. */
export function EditProfilePage() {
  const { t } = useTranslation(['social', 'errors']);
  const profile = useLoaderData<typeof editProfileLoader>();
  const { fieldErrors = {}, formError, isSaved } = useActionData<typeof editProfileAction>() ?? {};
  const isSending = useNavigation().state === 'submitting';
  const [isUploading, setIsUploading] = useState(false);

  return (
    <FormCard title={t('editProfile.title')}>
      {/* noValidate: the shared schema checks the form, with messages in the member's language */}
      <Form method="post" noValidate>
        {/* The key changes when a new avatar is saved: the upload field is empty again */}
        <AvatarField
          key={profile.avatarFileId}
          profile={profile}
          onUploadingChange={setIsUploading}
        />
        <TextField
          label={t('editProfile.displayName')}
          name="displayName"
          defaultValue={profile.displayName}
          error={fieldErrors.displayName}
          required
        />
        <TextArea
          label={t('editProfile.bio')}
          name="bio"
          defaultValue={profile.bio ?? ''}
          characterLimit={BIO_MAX_LENGTH}
          error={fieldErrors.bio}
        />
        <RequiredLegend />
        {formError && <Notice tone="error">{t(formError)}</Notice>}
        {isSaved && <p role="status">{t('editProfile.saved')}</p>}
        <Button type="submit" disabled={isSending || isUploading}>
          {t('editProfile.submit')}
        </Button>
      </Form>
    </FormCard>
  );
}
