import type { ContentType } from '@ft/shared';

/** The choices of `kind`, as in the music schema of `CreateContentSchema`. */
const MUSIC_KINDS = ['track', 'album', 'playlist'] as const;

/**
 * The fields of `details` for each type, in the order of the form. Each name is also the key
 * of its label in `content.json` (`addContent.details.<name>`). A field with `options` is a list.
 */
export const DETAIL_FIELDS = {
  book: [
    { name: 'pages', input: 'number' },
    { name: 'isbn', input: 'text' },
    { name: 'publisher', input: 'text' },
    { name: 'language', input: 'text' },
  ],
  movie: [
    { name: 'runtime_min', input: 'number' },
    { name: 'language', input: 'text' },
  ],
  music: [
    { name: 'album', input: 'text' },
    { name: 'duration_sec', input: 'number' },
    { name: 'kind', options: MUSIC_KINDS },
    { name: 'platform', input: 'text' },
  ],
  meditation: [
    { name: 'duration_min', input: 'number' },
    { name: 'technique', input: 'text' },
  ],
  photo: [
    { name: 'camera', input: 'text' },
    { name: 'location', input: 'text' },
    { name: 'taken_at', input: 'date' },
  ],
  game: [
    { name: 'platform', input: 'text' },
    { name: 'hours_played', input: 'number' },
  ],
  painting: [
    { name: 'medium', input: 'text' },
    { name: 'width_cm', input: 'number' },
    { name: 'height_cm', input: 'number' },
  ],
} as const satisfies Record<ContentType, readonly object[]>;
