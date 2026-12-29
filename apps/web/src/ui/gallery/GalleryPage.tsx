import { ButtonsSection } from './ButtonsSection';
import { ChoicesSection } from './ChoicesSection';
import { ColorsSection } from './ColorsSection';
import { DisplaySection } from './DisplaySection';
import { FieldsSection } from './FieldsSection';
import { IconsSection } from './IconsSection';
import { RadiusSection } from './RadiusSection';
import { ShadowsSection } from './ShadowsSection';
import { SpacingSection } from './SpacingSection';
import { TextStylesSection } from './TextStylesSection';
import './gallery.css';

/**
 * Everything the toolkit has, on one page: /kit. Spec: documentation/toolkit-building.md, step 2.
 * It is a tool, not a page of the site: no menu links to it, and its texts stay in English.
 *
 * To add a family of components: create its <Name>Section.tsx here, and add it to the list below.
 */
export function GalleryPage() {
  return (
    <div className="gallery" lang="en">
      <h1 className="gallery__title">Toolkit</h1>
      <ColorsSection />
      <TextStylesSection />
      <SpacingSection />
      <RadiusSection />
      <ShadowsSection />
      <IconsSection />
      <ButtonsSection />
      <FieldsSection />
      <DisplaySection />
      <ChoicesSection />
    </div>
  );
}
