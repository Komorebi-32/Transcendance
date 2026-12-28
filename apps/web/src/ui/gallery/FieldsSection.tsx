import { Select } from '../select/Select';
import { TextArea } from '../text-area/TextArea';
import { TextField } from '../text-field/TextField';
import { FormExample } from './FormExample';
import { GallerySection } from './GallerySection';

// Focus them with the keyboard to see the focus state.
export function FieldsSection() {
  return (
    <GallerySection title="Fields and forms">
      <h3 className="gallery-section__subtitle">TextField</h3>
      <ul className="gallery-grid">
        <li className="gallery-card">
          <TextField label="Required" placeholder="you@example.com" required />
        </li>
        <li className="gallery-card">
          <TextField label="With a hint" hint="Shown on your profile." />
        </li>
        <li className="gallery-card">
          <TextField
            label="Error"
            defaultValue="alex@exam"
            error="This format is not valid."
            required
          />
        </li>
        <li className="gallery-card">
          <TextField label="Disabled" placeholder="you@example.com" disabled required />
        </li>
      </ul>

      <h3 className="gallery-section__subtitle">TextArea</h3>
      <ul className="gallery-grid">
        <li className="gallery-card">
          <TextArea
            label="With a counter"
            placeholder="Say a few words about it…"
            characterLimit={140}
          />
        </li>
        <li className="gallery-card">
          <TextArea label="Past the limit" defaultValue="Side B is the best." characterLimit={12} />
        </li>
        <li className="gallery-card">
          <TextArea label="Error" error="This field is required." required />
        </li>
        <li className="gallery-card">
          <TextArea label="Disabled" defaultValue="Side B is the best." disabled required />
        </li>
      </ul>

      <h3 className="gallery-section__subtitle">Select</h3>
      <ul className="gallery-grid">
        <li className="gallery-card">
          <Select label="Category" defaultValue="music" required>
            <option value="book">Book</option>
            <option value="film">Film</option>
            <option value="music">Music</option>
          </Select>
        </li>
        <li className="gallery-card">
          <Select label="Error" error="Pick a category." required>
            <option value="">Choose…</option>
          </Select>
        </li>
        <li className="gallery-card">
          <Select label="Disabled" disabled required>
            <option value="music">Music</option>
          </Select>
        </li>
      </ul>

      <h3 className="gallery-section__subtitle">FormCard, RequiredLegend and toFieldErrors</h3>
      <FormExample />
    </GallerySection>
  );
}
