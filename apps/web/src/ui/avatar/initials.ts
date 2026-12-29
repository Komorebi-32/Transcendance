/**
 * Reads the initials shown in place of a missing picture: "Alex Lopez" and "alex" both give "AL".
 *
 * The first letters of the first and last words, or the first two letters of a single word.
 */
export function readInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const [firstWord = ''] = words;
  const lastWord = words.at(-1) ?? '';
  // Array.from reads whole characters: an emoji is not cut in half.
  const letters =
    words.length > 1
      ? [Array.from(firstWord)[0], Array.from(lastWord)[0]]
      : Array.from(firstWord).slice(0, 2);
  return letters.join('').toUpperCase();
}
