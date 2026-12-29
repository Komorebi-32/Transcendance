/**
 * The token names of tokens.css, grouped the way the gallery shows them.
 * Names only: the values are read from the page (Token.tsx), so they can't drift apart.
 * tokens.test.ts fails when a token of tokens.css is missing here.
 */
export const colorGroups = [
  {
    title: 'Backgrounds',
    tokens: [
      '--color-bg-page',
      '--color-bg-cloud',
      '--color-bg-surface',
      '--color-bg-input',
      '--color-bg-subtle',
      '--color-bg-notice',
      '--color-bg-sidebar',
      '--color-bg-band',
      '--color-bg-error',
      '--color-bg-scrim',
    ],
  },
  {
    title: 'Actions',
    tokens: [
      '--color-action-primary',
      '--color-action-primary-hover',
      '--color-action-secondary',
      '--color-action-secondary-hover',
      '--color-action-accent',
      '--color-action-accent-hover',
      '--color-action-disabled',
      '--color-action-selected',
    ],
  },
  {
    title: 'Text',
    tokens: [
      '--color-text-primary',
      '--color-text-secondary',
      '--color-text-placeholder',
      '--color-text-link',
      '--color-text-brand',
      '--color-text-on-primary',
      '--color-text-on-accent',
      '--color-text-disabled',
      '--color-text-error',
      '--color-text-inverse',
    ],
  },
  {
    title: 'Borders',
    tokens: [
      '--color-border-default',
      '--color-border-strong',
      '--color-border-subtle',
      '--color-border-sidebar',
      '--color-border-primary',
      '--color-border-focus',
      '--color-border-error',
      '--color-border-brand',
    ],
  },
  {
    title: 'Status',
    tokens: ['--color-status-online'],
  },
];

export const fontFamilies = ['--font-display-family', '--font-body-family'];

export const textStyles = [
  '--font-site-title',
  '--font-site-title-small',
  '--font-heading-1',
  '--font-heading-2',
  '--font-heading-3',
  '--font-body-large',
  '--font-body',
  '--font-body-strong',
  '--font-body-small',
  '--font-body-italic',
  '--font-label',
  '--font-label-strong',
  '--font-button-large',
  '--font-button',
  '--font-tab',
];

export const spacings = [
  '--space-2xs',
  '--space-xs',
  '--space-sm',
  '--space-md',
  '--space-lg',
  '--space-xl',
  '--space-2xl',
  '--space-3xl',
  '--space-4xl',
];

export const radii = [
  '--radius-none',
  '--radius-sm',
  '--radius-md',
  '--radius-lg',
  '--radius-full',
];

export const shadows = [
  '--shadow-brick-raised',
  '--shadow-brick-pressed',
  '--shadow-popover',
  '--focus-ring',
];
