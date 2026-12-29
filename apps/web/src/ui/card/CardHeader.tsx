import './card.css';

type CardHeaderProps = {
  /** Already translated: "Create your profile". */
  title: string;
  /** Lets the card take its name from the title (`aria-labelledby`). */
  id?: string;
};

/** Renders the title bar of a card (Figma: Card header). `Card` adds it when it has a `title`. */
export function CardHeader({ title, id }: CardHeaderProps) {
  return (
    <h2 id={id} className="card__header">
      {title}
    </h2>
  );
}
