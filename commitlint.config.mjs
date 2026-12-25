/** The rules of CONTRIBUTING.md §3, checked on every pull request title (.github/workflows/pr-title.yml). */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
    // The scopes of CONTRIBUTING.md §3.3: change both in the same pull request
    'scope-enum': [
      2,
      'always',
      [
        ...['front', 'back', 'docker', 'db', 'i18n', 'pwa', 'deps'], // A
        ...['auth', 'oauth', '2fa', 'ui', 'room'], // B
        ...['profile', 'ws', 'chat', 'friends', 'notif', 'browsers', 'legal', 'readme'], // C
        ...['content', 'upload', 'search', 'tagging', 'moderation', 'gdpr'], // D
        '3d',
      ],
    ],
  },
};
