import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button } from '../button/Button';
import { toFieldErrors, type FieldErrors } from '../field/field-errors';
import { FormCard } from '../form-card/FormCard';
import { RequiredLegend } from '../required-legend/RequiredLegend';
import { TextArea } from '../text-area/TextArea';
import { TextField } from '../text-field/TextField';

const BIO_MAX_LENGTH = 140;

// In a real page, the schema comes from @ft/shared: the API checks the same rules.
const ProfileSchema = z.object({
  name: z.string().trim().min(1).max(30),
  website: z.union([z.literal(''), z.url()]),
  bio: z.string().max(BIO_MAX_LENGTH),
});
type Profile = z.infer<typeof ProfileSchema>;

/** A form read with FormData and checked with a Zod schema: send it empty to see the errors. */
export function FormExample() {
  const [errors, setErrors] = useState<FieldErrors<Profile>>({});
  const [isSent, setIsSent] = useState(false);

  function sendProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = ProfileSchema.safeParse(Object.fromEntries(form));
    setErrors(result.success ? {} : toFieldErrors(result.error));
    setIsSent(result.success);
  }

  return (
    <FormCard title="Create your profile">
      {/* noValidate: the schema checks the form, with translated messages */}
      <form onSubmit={sendProfile} noValidate>
        <TextField label="Name" name="name" error={errors.name} required />
        <TextField label="Website" name="website" type="url" error={errors.website} />
        <TextArea label="About you" name="bio" error={errors.bio} characterLimit={BIO_MAX_LENGTH} />
        <RequiredLegend />
        <Button type="submit">Save</Button>
        {isSent && <p className="gallery-sample">Valid: nothing is sent from the gallery.</p>}
      </form>
    </FormCard>
  );
}
