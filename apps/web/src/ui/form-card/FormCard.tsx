import type { ReactNode } from 'react';
import { Card } from '../card/Card';
import './form-card.css';

type FormCardProps = {
  /** Already translated: "Create your profile". */
  title: string;
  /** The page's form: its fields one per line, then its button at the bottom left. */
  children: ReactNode;
};

/** Renders a form in a card under a title bar (layout of `forms.png`). */
export function FormCard({ title, children }: FormCardProps) {
  return (
    <Card title={title}>
      <div className="form-card">{children}</div>
    </Card>
  );
}
