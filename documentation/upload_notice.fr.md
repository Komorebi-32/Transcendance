# Upload de fichiers : notice pour Samira

_De Benjamin, le 12 déc. Issue : [#6](https://github.com/Komorebi-32/Transcendance/issues/6). Branche : `feat/6-upload-field`._

**En bref :** le champ d'upload est prêt côté front, mais **il simule l'envoi** : rien n'est vérifié ni envoyé, et n'importe quel fichier est accepté. Il te reste à remplir deux fonctions dans [upload.data.ts](../apps/web/src/features/content/upload.data.ts) et à écrire les routes de l'API.

Trois points sont à régler avec Merve et moi : voir [À décider ensemble](#à-décider-ensemble).

## Essayer

```bash
git fetch
git switch feat/6-upload-field
pnpm install
pnpm dev
```

Ouvre http://localhost:5173/content/new et choisis un fichier, ou dépose-le dans la zone. La page marche sans l'API. Pour travailler aussi sur l'API, lance `make dev`, qui démarre en plus la base de données.

La branche part de `feat/21-design-system` (le design system), avec `main` mergée dedans : tu as donc aussi toute la base de Merve.

## Ce qui est prêt côté front

Le champ passe par trois étapes : une zone de dépôt, une barre de progression, puis une carte avec l'aperçu, le nom, la taille et le bouton « Supprimer ». Il affiche aussi les erreurs, et il est traduit en anglais, français et espagnol.

Chaque étape a été testée dans Chromium : les tailles sont celles de Figma et la console est vide. Lint, types, tests et build passent.

| Fichier (dans `apps/web/src/`) | Rôle | Tu y touches ? |
|---|---|---|
| `features/content/upload.data.ts` | Les deux fonctions à remplir : envoyer et supprimer | **Oui** |
| `features/content/AddContentPage.tsx` | La page « Ajouter un contenu », avec seulement le champ d'upload | Oui, elle est à toi |
| `features/content/routes.tsx` | L'adresse de la page, `/content/new` | Oui, si tu veux la changer |
| `i18n/locales/*/content.json` | Les textes, dans les 3 langues | Oui, si tu ajoutes des textes |
| `ui/UploadField.tsx` | Le composant. Il gère l'affichage, pas les règles ni l'envoi | Non, demande-moi |
| `ui/tokens.css` | Les couleurs, polices et espacements. Ce sont ceux de cubadust 2004, en attendant le choix du design system : le style changera ici, sans toucher à ton code | Non |

Les autres champs de la page Figma (catégorie, titre, tags…) ne sont pas codés : ils dépendent de tes schémas de contenu.

**Où en est l'issue #6 :**

- [x] Choisir un fichier dans l'interface
- [x] Afficher le nom du fichier
- [x] Afficher clairement les erreurs
- [x] Tester en local
- [ ] Refuser les fichiers de plus de 10 Mo
- [ ] Refuser les autres formats
- [ ] Utiliser les règles partagées de `@ft/shared`

## Ce que tu as à faire

### 1. Les règles partagées

Mets-les dans `@ft/shared`, pour que le front et l'API appliquent les mêmes. Par exemple, dans `packages/shared/src/content/files.ts` :

```ts
export const FILE_MAX_SIZE = 10 * 1024 * 1024;
export const FILE_MIME_TYPES: readonly string[] = ['image/png', 'image/jpeg', 'application/pdf'];

/** Ce que l'API répond après un upload */
export const UploadedFileSchema = z.object({ id: UuidSchema });
```

Exporte le fichier dans `packages/shared/src/index.ts`, puis lance `pnpm --filter @ft/shared build`.

### 2. Les deux fonctions du front

Garde leurs paramètres et leurs résultats, et remplace ce qu'il y a dedans. Le nom des routes est une proposition, à toi de choisir :

```ts
export async function uploadFile(file: File, { signal }: UploadOptions): Promise<UploadedFile> {
  if (!FILE_MIME_TYPES.includes(file.type))
    throw new ApiRequestError({
      statusCode: 415,
      code: 'unsupported_media_type',
      message: 'Unsupported file type',
    });
  if (file.size > FILE_MAX_SIZE)
    throw new ApiRequestError({
      statusCode: 413,
      code: 'payload_too_large',
      message: 'File too large',
    });

  const form = new FormData();
  form.append('file', file);
  return api.post('/files', form, UploadedFileSchema, { signal });
}

export async function deleteFile(id: string): Promise<void> {
  await api.delete(`/files/${id}`);
}
```

- **Erreurs :** lance une `ApiRequestError`, et le champ affiche son message sous la zone, déjà traduit (« Ce fichier est trop volumineux. », « Ce type de fichier n'est pas pris en charge. »). Les erreurs renvoyées par l'API s'affichent de la même façon.
- **Vérifie toujours le type ici.** L'attribut `accept` du champ filtre seulement la fenêtre de choix : un fichier déposé à la souris peut être de n'importe quel type.
- **Progression :** avec ce code, la barre reste à 0 % jusqu'à la fin de l'envoi. Voir [À décider ensemble](#à-décider-ensemble).

### 3. L'API

Suis le guide de Merve, [adding-a-feature.fr.md](platform/adding-a-feature.fr.md), avec un module dans `apps/api/src/modules/content/`. La table `files` existe déjà : pas de migration à écrire pour commencer.

| Route proposée | Ce qu'elle fait |
|---|---|
| `POST /api/files` | Vérifie le fichier, l'enregistre sur le disque, crée la ligne dans `files` et répond `{ id }` |
| `GET /api/files/:id` | Envoie le fichier, après avoir vérifié que le membre a le droit de voir la pièce qui le montre |
| `DELETE /api/files/:id` | Supprime la ligne **et** le fichier sur le disque, seulement si le membre en est le propriétaire |

- **Recevoir le fichier :** `FileInterceptor('file')` de `@nestjs/platform-express`, déjà installé. Ajoute `@types/multer` pour les types.
- **Taille :** avec `limits: { fileSize: FILE_MAX_SIZE }`, un fichier trop gros donne déjà l'erreur `payload_too_large`, sans code en plus.
- **Type :** ne te fie pas au type annoncé par le navigateur, on peut le falsifier. Le `FileTypeValidator` de NestJS lit le contenu du fichier. Par défaut, son refus donne une erreur 400 : règle `errorHttpStatusCode` sur 415 dans le `ParseFilePipe` pour obtenir le bon message.
- **Stockage :** hors du dossier public, sous un nom que tu génères (par exemple l'id), jamais celui envoyé par le membre. Dans Docker, il faut un volume `uploads` dans `docker-compose.yml`, sinon les fichiers disparaissent quand le conteneur est recréé. L'API y tourne avec l'utilisateur `node` : il doit pouvoir écrire dans ce volume.
- **Colonnes obligatoires de `files` :** `ownerId`, `mimeType`, `size`, `storagePath`, `checksum`.

## À décider ensemble

| Sujet | Le problème | Avec qui |
|---|---|---|
| **Barre de progression** | Le sujet la demande (« Progress indicators for uploads »), mais le client API de Merve ne peut pas donner la progression : il utilise `fetch`. Une piste : y ajouter un envoi avec `XMLHttpRequest`, qui la donne. Le champ est prêt : il suffit d'appeler `onProgress` avec un nombre de 0 à 1 | Merve |
| **Limite du proxy** | nginx refuse tout envoi de plus de 1 Mo. Ça marche donc avec `pnpm dev`, mais pas avec `make` : le champ affiche « Un problème est survenu de notre côté ». Il faut ajouter `client_max_body_size` dans `infra/proxy/default.conf.template`, un peu au-dessus de 10 Mo (par exemple `11m`) | Merve |
| **Membre connecté** | `files.ownerId` est obligatoire, mais la connexion n'existe pas encore (`@CurrentUser()`, à venir). En attendant, tu peux utiliser un membre de démo, comme Ada (`make seed`) | Benjamin |

**Formats :** Figma indique « JPG, PNG or GIF », ton issue dit PNG, JPG et PDF. J'ai suivi ton issue. Un PDF s'affiche avec un carré gris à la place de l'aperçu.

**Plus tard :** le champ garde l'`id` du fichier pour lui. Quand tu feras le formulaire complet, il faudra qu'il le donne à la page, pour remplir `contents.file_id`. Dis-le-moi à ce moment-là, j'ajouterai ce qu'il faut au composant.

## Avant d'ouvrir la PR

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm test
make
```

Avec `make`, teste sur https://localhost:8443/content/new un fichier de 5 Mo, un de plus de 10 Mo et un format refusé. C'est le seul moyen de vérifier la limite du proxy.

Écris aussi tes routes et tes limites dans `documentation/contracts/content.md`, comme le prévoit [contracts.fr.md](platform/contracts.fr.md).

Cette branche contient des commits du design system qui ne sont pas encore sur `main` : `feat/21-design-system` doit être mergée avant elle.
