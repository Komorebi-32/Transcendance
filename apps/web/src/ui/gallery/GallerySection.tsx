import type { ReactNode } from 'react';

type Props = { title: string; children: ReactNode };

/** The frame of one family of the gallery: its title, then its examples. */
export function GallerySection({ title, children }: Props) {
  return (
    <section className="gallery-section">
      <h2 className="gallery-section__title">{title}</h2>
      {children}
    </section>
  );
}
