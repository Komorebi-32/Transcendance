**English** · [Français](mandatory-user-management-spec.fr.md)

# What is this doc

Requirements for the mandatory user management: sign-up and log-in with email and password (subject p. 9). Read it before building the sign-up form or its API route.

# Sign-up

## Display name

- The display name is 1 to 50 characters, the same rule as in the profile. The limit is `DISPLAY_NAME_MAX_LENGTH` in `@ft/shared`: use the constant, never the number.
- The sign-up route in the API must check the limit as well as the form. The `display_name` column has no length limit in the database, so a request sent without the form would otherwise save a longer name.
