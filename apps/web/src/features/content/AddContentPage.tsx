import { useTranslation } from 'react-i18next';
import { UploadField } from '../../ui/UploadField';
import { deleteFile, uploadFile } from './upload.data';

/** Add a content. Only the file for now: the other fields of the Figma page come later. */
export function AddContentPage() {
  const { t } = useTranslation('content');

  return (
    <section>
      <h1>{t('addContent.title')}</h1>
      <UploadField
        label={t('addContent.file.label')}
        hint={t('addContent.file.hint')}
        accept="image/png,image/jpeg,application/pdf"
        upload={uploadFile}
        remove={deleteFile}
      />
    </section>
  );
}
