import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Icon, iconNames } from './Icon';

// Rendered to HTML on the server side: no browser needed for these checks.
const render = (element: ReactElement) => renderToStaticMarkup(element);

describe('Icon', () => {
  it('has the 8 icons of Figma', () => {
    expect(iconNames).toHaveLength(8);
  });

  it.each(iconNames)('%s is hidden from screen readers by default', (name) => {
    const html = render(<Icon name={name} />);

    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('aria-label');
  });

  it('gives a single-color icon with a label the role of an image', () => {
    const html = render(<Icon name="close" label="Close" />);

    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Close"');
    expect(html).not.toContain('aria-hidden');
  });

  it('gives a glossy icon with a label its alt text', () => {
    const html = render(<Icon name="search" label="Search" />);

    expect(html).toContain('<img ');
    expect(html).toContain('alt="Search"');
    expect(html).not.toContain('aria-hidden');
  });

  it('keeps the class given by the page', () => {
    expect(render(<Icon name="menu" className="header__menu" />)).toContain(
      'class="icon icon--mono header__menu"',
    );
  });
});
