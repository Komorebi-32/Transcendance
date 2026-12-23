import { Button, type ButtonSize, type ButtonVariant } from '../button/Button';
import { ButtonLink } from '../button/ButtonLink';
import { IconButton } from '../icon-button/IconButton';
import { Tabs } from '../tabs/Tabs';
import { GallerySection } from './GallerySection';

const variants: ButtonVariant[] = ['primary', 'secondary', 'accent'];
const sizes: ButtonSize[] = ['medium', 'large'];

// Hover, focus (with the keyboard) and press them to see their states.
export function ButtonsSection() {
  return (
    <GallerySection title="Buttons and tabs">
      <h3 className="gallery-section__subtitle">Button</h3>
      <ul className="gallery-list">
        {variants.map((variant) =>
          sizes.map((size) => (
            <li key={`${variant}-${size}`} className="gallery-row gallery-row--wrap">
              <code className="gallery-token gallery-token__name">
                {variant} {size}
              </code>
              <Button variant={variant} size={size}>
                Button
              </Button>
              <Button variant={variant} size={size} icon="check">
                With icon
              </Button>
              <Button variant={variant} size={size} disabled>
                Disabled
              </Button>
            </li>
          )),
        )}
      </ul>

      <h3 className="gallery-section__subtitle">ButtonLink</h3>
      <div className="gallery-row gallery-row--wrap">
        <ButtonLink to="/kit">A link to this page</ButtonLink>
        <ButtonLink to="/kit" variant="secondary">
          Secondary link
        </ButtonLink>
      </div>

      <h3 className="gallery-section__subtitle">IconButton</h3>
      <div className="gallery-row gallery-row--wrap">
        <IconButton icon="search" label="Search" />
        <IconButton icon="notifications" label="Notifications, 3 unread" count={3} />
        <IconButton icon="friends-and-chat" label="Friends and chat, 120 unread" count={120} />
        <IconButton icon="menu" label="Open the menu" />
        <IconButton icon="close" label="Close" disabled />
      </div>

      <h3 className="gallery-section__subtitle">Tabs</h3>
      <div className="gallery-card">
        <Tabs
          label="Example tabs"
          tabs={[
            {
              id: 'what',
              label: 'What?',
              content: <p className="gallery-sample">The first panel.</p>,
            },
            {
              id: 'why',
              label: 'Why?',
              content: <p className="gallery-sample">The second panel.</p>,
            },
            {
              id: 'how',
              label: 'How?',
              content: <p className="gallery-sample">The third panel.</p>,
            },
          ]}
        />
      </div>
    </GallerySection>
  );
}
