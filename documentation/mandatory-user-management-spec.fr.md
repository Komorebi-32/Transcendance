[English](mandatory-user-management-spec.md) · **Français** (traduction : la version anglaise fait foi)

# À quoi sert ce document

Les exigences de la gestion utilisateur obligatoire : inscription et connexion par email et mot de passe (sujet p. 9). À lire avant de construire le formulaire d'inscription ou sa route d'API.

# Inscription

## Nom affiché

- Le nom affiché fait 1 à 50 caractères, la même règle que dans le profil. La limite est `DISPLAY_NAME_MAX_LENGTH` dans `@ft/shared` : utiliser la constante, jamais le nombre.
- La route d'inscription de l'API doit vérifier la limite, en plus du formulaire. La colonne `display_name` n'a pas de limite de longueur dans la base de données : sans cette vérification, une requête envoyée sans passer par le formulaire enregistrerait un nom plus long.
