import { Checkbox } from '../checkbox/Checkbox';
import { RadioGroup } from '../radio-group/RadioGroup';
import { GallerySection } from './GallerySection';
import { TagExample } from './TagExample';
import { UploadExample } from './UploadExample';

const visibilityOptions = [
  { value: 'public', label: 'Public' },
  { value: 'friends', label: 'Friends only' },
  { value: 'private', label: 'Private' },
];

// Focus them with the keyboard to see the focus state.
export function ChoicesSection() {
  return (
    <GallerySection title="Choices and upload">
      <h3 className="gallery-section__subtitle">Checkbox</h3>
      <div className="gallery-row gallery-row--wrap">
        <Checkbox label="Unchecked" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Disabled" disabled />
        <Checkbox label="Checked and disabled" defaultChecked disabled />
      </div>

      <h3 className="gallery-section__subtitle">RadioGroup</h3>
      <ul className="gallery-grid">
        <li className="gallery-card">
          <RadioGroup
            legend="Who can see your room?"
            name="visibility"
            options={visibilityOptions}
            defaultValue="public"
          />
        </li>
        <li className="gallery-card">
          <RadioGroup
            legend="Disabled"
            name="disabled-visibility"
            options={visibilityOptions}
            defaultValue="public"
            disabled
          />
        </li>
      </ul>

      <h3 className="gallery-section__subtitle">Tag</h3>
      <TagExample />

      <h3 className="gallery-section__subtitle">UploadField</h3>
      <UploadExample />
    </GallerySection>
  );
}
