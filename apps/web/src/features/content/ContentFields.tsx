import { useTranslation } from 'react-i18next';
import type { ContentType, CreateContent } from '@ft/shared';
import { Select, TextArea, TextField, type FieldErrors } from '../../ui';
import { DETAIL_FIELDS } from './detail-fields';

/** As in `CreateContentSchema`: the counter turns red past it. */
const DESCRIPTION_MAX_LENGTH = 2000;

type ContentFieldsProps = {
  /** The messages of the last check, by field name. */
  errors: FieldErrors<CreateContent>;
};

/** Renders the fields every content has, whatever its type. */
export function SharedFields({ errors }: ContentFieldsProps) {
  const { t } = useTranslation('content');

  return (
    <>
      <TextField label={t('addContent.fields.title')} name="title" error={errors.title} required />
      <TextArea
        label={t('addContent.fields.description')}
        name="description"
        characterLimit={DESCRIPTION_MAX_LENGTH}
        error={errors.description}
      />
      <TextField
        label={t('addContent.fields.creator.label')}
        hint={t('addContent.fields.creator.hint')}
        name="creator"
        error={errors.creator}
      />
      <TextField
        label={t('addContent.fields.year')}
        name="year"
        type="number"
        error={errors.year}
      />
      <TextField
        label={t('addContent.fields.rating.label')}
        hint={t('addContent.fields.rating.hint')}
        name="rating"
        type="number"
        min={1}
        max={5}
        error={errors.rating}
      />
    </>
  );
}

/** Renders the fields of one type, named `details.<field>` for `readContentForm`. */
export function DetailFields({ type, errors }: ContentFieldsProps & { type: ContentType }) {
  const { t } = useTranslation('content');

  return DETAIL_FIELDS[type].map((field) => {
    const name = `details.${field.name}` as const;
    const label = t(`addContent.details.${field.name}`);
    if ('options' in field)
      return (
        <Select key={name} label={label} name={name} error={errors[name]}>
          <option value="" />
          {field.options.map((option) => (
            <option key={option} value={option}>
              {t(`addContent.kinds.${option}`)}
            </option>
          ))}
        </Select>
      );
    return (
      <TextField key={name} label={label} name={name} type={field.input} error={errors[name]} />
    );
  });
}
