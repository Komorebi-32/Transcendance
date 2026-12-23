import { useId, type ReactNode } from 'react';
import './form-card.css';

type FormCardProps = {
  /** Already translated: "Create your profile". */
  title: string;
  /** The page's form: its fields one per line, then its button at the bottom left. */
  children: ReactNode;
};

/**
 * Renders a form in a card under a title bar (Figma: Card header; layout of `forms.png`).
 *
 * TEMPORARY until the Card of step 6 (#59) exists: the title bar then moves to `CardHeader`.
 */
export function FormCard({ title, children }: FormCardProps) {
  const titleId = useId();

  return (
    <section className="form-card" aria-labelledby={titleId}>
      <h2 id={titleId} className="form-card__title">
        {title}
      </h2>
      <div className="form-card__body">{children}</div>
    </section>
  );
}
