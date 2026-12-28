**English** · [Français](README.fr.md)

# The toolkit

_Owner: Group B (Benjamin). Spec: [toolkit-building.md](../../../../documentation/toolkit-building.md)._

The React components of the design system (Figma: _Toy bricks room_). Build your pages with them, so every page has the same look. This is the first version: it covers what exists today, and grows with the toolkit.

## See them

Open **`/kit`** (https://localhost:8443/kit, or http://localhost:5173/kit with `pnpm dev`). It shows every token and every component with its variants. Hover, click and Tab through them to see their states.

## Import them

Always from the folder, never from a file inside it:

```tsx
import { Button, FormCard, RequiredLegend, TextArea, TextField, toFieldErrors } from '../../ui';
```

| Component | What it is for |
|---|---|
| `Button`, `ButtonLink` | An action; `ButtonLink` when the action changes page |
| `IconButton` | A square button with one icon; `label` is required |
| `Tabs` | Tabs and their panels |
| `Icon` | One icon: `<Icon name="close" />` |
| `TextField`, `TextArea`, `Select` | Form fields, with their label, hint, error and (`TextArea`) character counter |
| `FormCard`, `RequiredLegend` | The card around a form, and the line that explains the `*` mark |
| `Avatar` | A member's picture, or their initials; `isOnline` adds the online dot. Pass `alt=""` when the name is written next to it |
| `Notice` | A short message in the page: `tone="info"` or `"error"` |
| `SpeechBubble` | A chat message or a label, with its tail at the `top` or `bottom` |
| `Card`, `CardHeader` | A surface that groups content; its `title` adds the title bar (`CardHeader`) |
| `Spinner`, `Skeleton` | Something is loading; `Skeleton` for a list |
| `EmptyState` | A list with nothing in it: an icon, a message and an optional `action` button |
| `ErrorState` | Content that failed to load: the message and a retry button |
| `useToast` | Shows a short message that goes away by itself: `const showToast = useToast()`, then `showToast(t('…'))`. For an error, use `Notice` or `ErrorState`, which stay on screen |
| `toFieldErrors` | Turns a Zod error into one message per field, for their `error` prop |

## A form

```tsx
// In the route's action: the same schema as the API's, from @ft/shared
const parsed = CreateNoteSchema.safeParse({ text: form.get('text') });
if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

// In the page
<FormCard title={t('notes.title')}>
  <Form method="post" noValidate>
    <TextArea
      label={t('notes.form.label')}
      name="text"
      characterLimit={NOTE_MAX_LENGTH}
      error={result?.fieldErrors?.text}
      required
    />
    <RequiredLegend />
    <Button type="submit">{t('notes.form.submit')}</Button>
  </Form>
</FormCard>
```

- A field without `required` says "(optional)" by itself.
- The fields take every prop of their HTML element: `name` and `defaultValue` for a form read with `FormData`, or `value` and `onChange` for React state. Except `id`, `aria-describedby` and `aria-invalid`, which the field sets itself: use `label`, `hint` and `error`.
- An error from the API (the moderation AI's refusal, for example) goes to the same `error` prop.
- A nested field has its dot path, as in the API's errors: `error={errors['details.isbn']}`.
- A Zod `.refine()` on the whole form needs a `path` (`{ path: ['confirm'] }`): without it, `toFieldErrors` has no field to give the message to, and nothing is shown.
- The `TextArea` counter includes the spaces at both ends, which a schema with `.trim()` doesn't count: near the limit, it can say "too many" for a text the schema accepts.
- `noValidate`: the schema checks the form, with messages in the member's language.

A full example: `gallery/FormExample.tsx`.

## Rules for your page

- **Only tokens in your CSS:** colors, fonts, spacing, radius and shadows are `var(--…)` from `tokens.css`. No hex color, no pixel spacing.
- **No hard-coded text:** labels, hints and errors come translated from your page (`t('…')`).
- **Every icon-only button has a label**, read by screen readers.
- **Missing a component?** Don't style your own: ask Benjamin. It may be planned (spec §5).

## Add a component or a gallery section

1. A folder per component: `my-thing/MyThing.tsx`, `my-thing.css`, `MyThing.test.tsx`. Follow the rules of the spec, §3.
2. Export it from `index.ts`.
3. Show it in the gallery: add a `<Name>Section.tsx` in `gallery/`, then one line in `GalleryPage.tsx`.
