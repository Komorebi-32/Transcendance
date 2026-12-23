/** The name of a token and its real value, read from the page: tokens.css stays the only source. */
export function Token({ name }: { name: string }) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name);

  return (
    <span className="gallery-token">
      <code className="gallery-token__name">{name}</code>
      <code className="gallery-token__value">{value}</code>
    </span>
  );
}
