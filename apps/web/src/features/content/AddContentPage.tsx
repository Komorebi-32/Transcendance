import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, useActionData, useNavigation } from 'react-router';
import { ContentTypeSchema, type ContentType } from '@ft/shared';
import { deleteFile, uploadFile } from '../../app/api/files';
import {
  Button,
  FormCard,
  RequiredLegend,
  Select,
  UploadField,
  type UploadOptions,
} from '../../ui';
import type { addContentAction, AddContentActionResult } from './content.data';
import { DetailFields, SharedFields } from './ContentFields';

/** Add a content: its type, the shared fields, the fields of its type and a file. */
export function AddContentPage() {
  const result = useActionData<typeof addContentAction>();

  // After each save, a new key gives an empty form. It stays the same after a failed check,
  // so the member keeps what they typed. React's pattern: adjust a state while rendering.
  const [lastSavedId, setLastSavedId] = useState<string>();
  if (result?.savedId && result.savedId !== lastSavedId) setLastSavedId(result.savedId);

  return <AddContentForm key={lastSavedId ?? 'new'} result={result} />;
}

/** The form itself, with the type chosen and the file sent so far. */
function AddContentForm({ result }: { result?: AddContentActionResult }) {
  const { t } = useTranslation(['content', 'errors']);
  const isSending = useNavigation().state === 'submitting';
  const [type, setType] = useState<ContentType>('book');
  const [fileId, setFileId] = useState<string>();
  const [isUploading, setIsUploading] = useState(false);
  const errors = result?.fieldErrors ?? {};

  /** Sends the file, and blocks Save until it is done: a content sent meanwhile would lose it. */
  async function uploadWhileBlockingSave(file: File, options: UploadOptions) {
    setIsUploading(true);
    try {
      return await uploadFile(file, options);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <FormCard title={t('addContent.title')}>
      {/* noValidate: the shared schema checks the form, with messages in the member's language */}
      <Form method="post" noValidate>
        <Select
          label={t('addContent.fields.type')}
          name="type"
          value={type}
          onChange={(event) => setType(ContentTypeSchema.parse(event.target.value))}
          error={errors.type}
          required
        >
          {ContentTypeSchema.options.map((option) => (
            <option key={option} value={option}>
              {t(`types.${option}`)}
            </option>
          ))}
        </Select>
        <SharedFields errors={errors} />
        <DetailFields type={type} errors={errors} />
        <UploadField
          label={t('addContent.file.label')}
          hint={t('addContent.file.hint')}
          accept="image/png,image/jpeg,application/pdf"
          upload={uploadWhileBlockingSave}
          remove={deleteFile}
          onChange={setFileId}
        />
        {result?.isFileRefused && <p role="alert">{t('addContent.file.refused')}</p>}
        <input type="hidden" name="fileId" value={fileId ?? ''} />
        <RequiredLegend />
        <SendResult result={result} />
        <Button type="submit" disabled={isSending || isUploading}>
          {t('addContent.submit')}
        </Button>
      </Form>
    </FormCard>
  );
}

/** Renders the result of the last send: a failure of the request, or the saved content. */
function SendResult({ result }: { result?: AddContentActionResult }) {
  const { t } = useTranslation(['content', 'errors']);

  return (
    <>
      {result?.formError && <p role="alert">{t(result.formError)}</p>}
      {result?.savedId && <p role="status">{t('addContent.saved')}</p>}
    </>
  );
}
