import { useId, type ReactNode } from 'react';
import { CardHeader } from './CardHeader';
import './card.css';

type CardProps = {
  /** Already translated. Adds the title bar, which also names the card for screen readers. */
  title?: string;
  children: ReactNode;
};

/** Renders a surface that groups related content, with an optional title bar. */
export function Card({ title, children }: CardProps) {
  const titleId = useId();

  return (
    <section className="card" aria-labelledby={title ? titleId : undefined}>
      {title && <CardHeader id={titleId} title={title} />}
      <div className="card__body">{children}</div>
    </section>
  );
}
