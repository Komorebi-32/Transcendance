[English](README.md) · **Français**

# La boîte à outils

_Responsable : groupe B (Benjamin). Spécification : [toolkit-building.fr.md](../../../../documentation/toolkit-building.fr.md)._

Les composants React du design system (Figma : _Toy bricks room_). Construisez vos pages avec eux, pour que toutes les pages aient le même style. C'est une première version : elle couvre ce qui existe aujourd'hui, et grandit avec la boîte à outils.

## Les voir

Ouvrez **`/kit`** (https://localhost:8443/kit, ou http://localhost:5173/kit avec `pnpm dev`). La page montre chaque token et chaque composant avec ses variantes. Survolez-les, cliquez et parcourez-les avec Tab pour voir leurs états.

## Les importer

Toujours depuis le dossier, jamais depuis un fichier à l'intérieur :

```tsx
import { Button, FormCard, RequiredLegend, TextArea, TextField, toFieldErrors } from '../../ui';
```

| Composant | À quoi il sert |
|---|---|
| `Button`, `ButtonLink` | Une action ; `ButtonLink` quand l'action change de page |
| `IconButton` | Un bouton carré avec une icône ; `label` est obligatoire |
| `Tabs` | Des onglets et leurs panneaux |
| `Icon` | Une icône : `<Icon name="close" />` |
| `TextField`, `TextArea`, `Select` | Les champs de formulaire, avec leur libellé, leur aide, leur erreur et (`TextArea`) leur compteur de caractères |
| `FormCard`, `RequiredLegend` | La carte autour d'un formulaire, et la ligne qui explique la marque `*` |
| `Avatar` | La photo d'un membre, ou ses initiales ; `isOnline` ajoute le point « en ligne ». Passez `alt=""` quand le nom est écrit à côté |
| `Notice` | Un court message dans la page : `tone="info"` ou `"error"` |
| `SpeechBubble` | Un message du chat ou une étiquette, avec sa pointe en haut (`top`) ou en bas (`bottom`) |
| `Card`, `CardHeader` | Une surface qui regroupe du contenu ; son `title` ajoute la barre de titre (`CardHeader`) |
| `Spinner`, `Skeleton` | Quelque chose charge ; `Skeleton` pour une liste |
| `EmptyState` | Une liste vide : une icône, un message et un bouton facultatif (`action`) |
| `ErrorState` | Un contenu qui n'a pas pu se charger : le message et un bouton pour réessayer |
| `useToast` | Affiche un court message qui disparaît tout seul : `const showToast = useToast()`, puis `showToast(t('…'))`. Pour une erreur, utilisez `Notice` ou `ErrorState`, qui restent à l'écran |
| `toFieldErrors` | Transforme une erreur Zod en un message par champ, pour leur prop `error` |

## Un formulaire

```tsx
// Dans l'action de la route : le même schéma que l'API, de @ft/shared
const parsed = CreateNoteSchema.safeParse({ text: form.get('text') });
if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

// Dans la page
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

- Un champ sans `required` affiche « (facultatif) » tout seul.
- Les champs acceptent toutes les props de leur élément HTML : `name` et `defaultValue` pour un formulaire lu avec `FormData`, ou `value` et `onChange` pour un état React. Sauf `id`, `aria-describedby` et `aria-invalid`, que le champ définit lui-même : utilisez `label`, `hint` et `error`.
- Une erreur de l'API (le refus de l'IA de modération, par exemple) va dans la même prop `error`.
- Un champ imbriqué a son chemin avec des points, comme dans les erreurs de l'API : `error={errors['details.isbn']}`.
- Un `.refine()` de Zod sur tout le formulaire a besoin d'un `path` (`{ path: ['confirm'] }`) : sans lui, `toFieldErrors` ne sait pas à quel champ donner le message, et rien ne s'affiche.
- Le compteur de `TextArea` inclut les espaces aux deux bouts, qu'un schéma avec `.trim()` ne compte pas : près de la limite, il peut dire « en trop » pour un texte que le schéma accepte.
- `noValidate` : le schéma vérifie le formulaire, avec des messages dans la langue du membre.

Un exemple complet : `gallery/FormExample.tsx`.

## Les règles pour votre page

- **Uniquement des tokens dans votre CSS :** couleurs, polices, espacements, arrondis et ombres sont des `var(--…)` de `tokens.css`. Pas de couleur hexadécimale, pas d'espacement en pixels.
- **Pas de texte en dur :** libellés, aides et erreurs viennent traduits de votre page (`t('…')`).
- **Chaque bouton avec seulement une icône a un libellé**, lu par les lecteurs d'écran.
- **Il manque un composant ?** Ne stylez pas le vôtre : demandez à Benjamin. Il est peut-être prévu (spécification §5).

## Ajouter un composant ou une section de galerie

1. Un dossier par composant : `my-thing/MyThing.tsx`, `my-thing.css`, `MyThing.test.tsx`. Suivez les règles de la spécification, §3.
2. Exportez-le depuis `index.ts`.
3. Montrez-le dans la galerie : ajoutez un `<Name>Section.tsx` dans `gallery/`, puis une ligne dans `GalleryPage.tsx`.
