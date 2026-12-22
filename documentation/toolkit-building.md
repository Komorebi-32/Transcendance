**English** · [Français](toolkit-building.fr.md)

# Building the toolkit

_Owner: Group B, Identity, UI kit and room (Benjamin). Issue: #50._

# What is this doc

The specs to build the toolkit: the React version of the approved design system, which every page of the site is built from, plus the helpers that let every group build test pages for its module quickly. It says what goes in, where, how, and in which order. Each step below becomes one sub-issue of #50 and one small pull request.

**Sources**
- The design system: the Figma file _Toy bricks room_, https://www.figma.com/design/8y3gcvJmxqYaaiKc65vmYI (approved Dec 20, [front.md](front.md) §6). Its pages: Cover, Foundations, Components, Screens.
- The room picture: `design/prototypes/showcase_room/lego_v2.png` ([front.md](front.md) §3.2).
- The pages and menus to support: [front.md](front.md) §4 and §5.

## 1. Goals

- **The base of every page of the site.** The real pages are built from the toolkit: its layouts frame them, its components and form helpers fill them, its states show loading, empty and error. A page only adds what is its own: fetching its data in its `*.data.ts`, and arranging the components.
- **Test pages in minutes.** The same pieces, filled with the mock data of step 10, give any group a page that already looks like the site before its API endpoints exist. Turning a test page into the real one means replacing the mocks with API calls: the interface stays.
- **One look.** Pages use toolkit components and tokens, never their own colors, fonts or spacing.
- **Validate the Custom design system module** (Minor, subject p. 12): at least 10 reusable components, a color palette, typography and icons, used by the real pages, and all shown in the gallery page (§5, step 2) for the demo.
- **Explainable code.** Plain React and plain CSS, no UI library, so each team member can explain any component at evaluation.

## 2. Where it lives

The toolkit is the folder `apps/web/src/ui/`. It is not a workspace package: only the web app uses it. If a second app ever needs it, the folder moves to `packages/ui` later.

The folder already exists and is the right place:
- `tokens.css` was written for the design system (variable names from Figma, owner: Benjamin). Its values are a placeholder taken from the cubadust 2004 prototype: step 1 replaces them.
- `UploadField.tsx`, `upload-field.css`, `file-size.ts` and `icons/upload.svg` came with the file upload module (#43). The upload field is also a Figma component, so it stays and gets restyled in step 5b.

### Folder layout (target)

```
apps/web/src/ui/
├── index.ts               ← the only import path for pages: everything public is exported here
├── tokens.css             ← design tokens (step 1)
├── fonts.css              ← @font-face rules (step 1)
├── fonts/                 ← the self-hosted font files (step 1)
├── README.md              ← how to use the toolkit (step 5a, completed in step 10)
├── icons/                 ← SVG files + Icon component (step 3)
├── button/                ← one folder per component
│   ├── Button.tsx
│   ├── button.css
│   └── Button.test.tsx
├── …                      ← the other components (steps 4 to 8)
├── layouts/               ← AppLayout, WelcomeLayout, RoomLayout (step 9)
├── mocks/                 ← mock data for test pages (step 10)
└── gallery/               ← the /kit page (step 2, then each step adds its section)
```

The existing upload field files move to `ui/upload-field/` in step 5b.

## 3. Rules for every component

### The boundary

- Pages import from `ui/index.ts` only (`import { Button, TextField } from '../../ui'`), never from a file inside a component folder.
- The toolkit never imports from `features/`, and from `app/` only `app/api/api-error.ts`. It may also import `@ft/shared` (types), `react`, `react-router` (links) and `react-i18next`.
- **Why `api-error.ts` is allowed:** it holds the one error type every failed API call throws (`ApiRequestError`) and `errorMessageKey`, which turns any error into a translation key. It has no side effects and no network code: it is the web app's shared error vocabulary, already used by `UploadField` and needed by the forms of step 5a to show API errors next to their fields. The rest of `app/` (the API client, the router, the pages) stays out of reach.
- Components know nothing about the API: data comes in through props, actions go out through callbacks.
- **The language switcher stays Merve's.** `i18n/LanguageSwitcher.tsx` saves the language choice, and later will save it to the member's account. `Footer` and the welcome `Header` don't import it and don't have their own: they take it as a prop (`languageSwitcher`), and `RootLayout` or the layout passes `<LanguageSwitcher />`. The toolkit styles it from its own CSS, or through a `className` prop added to `LanguageSwitcher` with Merve.

### Code

- **Plain CSS, one file per component**, imported by its `.tsx`. Class names follow the BEM style already used by the upload field, with the component name as the block: `.button`, `.button--primary`, `.button__icon`.
- **Only tokens in CSS:** every color, font, spacing, radius and shadow is a `var(--…)` from `tokens.css`. No hex color and no pixel value for spacing in a component file. Sizes specific to one component (a 44 px icon button) are fine.
- **Figma variants become props, Figma states become CSS.** In Figma, `Button` has `Style` × `Size` × `State`. In React, `Style` and `Size` are props (`variant="primary"`, `size="large"`); `State` (hover, focus, disabled) is `:hover`, `:focus-visible` and `:disabled` in CSS, never a prop. `Device=Desktop / Mobile` variants become a media query, not a prop.
- **Extend the native element.** A component that wraps a `<button>` accepts every `<button>` prop: `type Props = ComponentPropsWithRef<'button'> & { variant?: …; size?: … }`, then spreads the rest onto the element. With React 19, `ref` is a normal prop: no `forwardRef`.
- **Defaults match the most common use:** `variant="primary"`, `size="medium"`, `type="button"` (a button inside a form never submits by accident).
- **One breakpoint:** 768 px, written in each media query (CSS variables don't work in media queries). Below it, the mobile variant of Figma (390 px wide); above it, the desktop one (1440 px).
- **A short doc comment** on each component and each prop that is not obvious, as in `UploadField.tsx`.

### Texts

- Components have no hard-coded text. Texts come from props (the page translates them), except the few the component owns (the "optional" mark, the character counter, the label of a close button). Those go in `apps/web/src/i18n/locales/<language>/common.json`, under a `ui` block, in the three languages (en, fr, es). See [platform/i18n.md](platform/i18n.md).
- One exception: `Footer` keeps the existing `footer.*` texts of `common.json` (`footer.label`, `footer.privacy`, `footer.terms`), not new `ui` keys.

### Accessibility

The WCAG 2.1 AA module ([front.md](front.md) §7) is easier if the toolkit gets it right once:
- Real elements: `<button>`, `<a>`, `<input>`, `<label>`, `<nav>`, `<ul>`. No clickable `<div>`.
- Every field has a visible `<label>` linked to it (`useId`). Errors and hints are linked with `aria-describedby`; an invalid field has `aria-invalid="true"`.
- Every icon-only control has an accessible name (`aria-label`); decorative icons have `aria-hidden="true"`.
- The focus ring is visible on every interactive element, with the `Focus/Ring` effect of Figma (`--focus-ring`, step 1).
- Text contrast is at least 4.5:1. Step 1 checks the text tokens against their backgrounds.
- Animations respect `prefers-reduced-motion`.

### Tests

- Each component has a `*.test.tsx` next to it, with **Vitest + Testing Library**. The test tooling comes with step 4, the first component step: `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` and `jsdom` as dev dependencies. Test files that render components start with `// @vitest-environment jsdom` (the default stays `node`, see `apps/web/vite.config.ts`).
- What a test checks: the component renders its label, the props change the right thing, the keyboard works (Tab, Enter, Space, Escape where it applies), callbacks fire. Not the colors: the gallery is for looking.

### From Figma to code

For each component, with the Figma plugin (skill `figma-design-to-code`):
1. `get_design_context` on the component set (node ids in §4). Its output is a reference to adapt, not code to paste: rewrite it with our tokens, our class names and native elements.
2. `get_screenshot` of the component set, and compare it with the gallery page in the browser.
3. Any value that is not a Figma variable (a one-off color, an odd spacing) is either mapped to the closest token or raised in the PR: no silent new value.

### Pull requests

- One step = one sub-issue of #50 = one PR, ideally under 400 changed lines (lock file aside). A step that grows past that is split in two (5a / 5b).
- Each PR adds its components to `ui/index.ts` and its section to the gallery, so the reviewer opens `/kit` and sees the change.
- Checks: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test` (the same as CI).

## 4. What Figma holds

Read from the Figma file on Dec 20. The node ids are those of the component sets, for `get_design_context`.

### Foundations (page `2:2`)

The variables already use the names of `tokens.css`, so step 1 changes values and adds the missing names. Values seen on the components:

| Group | Tokens |
|---|---|
| Text colors | `text-primary` #301308, `text-secondary` #68472b, `text-brand` #793316, `text-link` #8e4920, `text-placeholder` #7f5f3c, `text-disabled` #a9885d, `text-error` #7f2a16, `text-inverse`, `text-on-primary`, `text-on-accent` #fffaf0 |
| Backgrounds | `bg-page` / `bg-cloud` #f1e2c2, `bg-surface` / `bg-input` #fffaf0, `bg-subtle` #fbf3e2, `bg-notice` #f6ebd3, `bg-sidebar` #eeddb8, `bg-band` #d8b580 |
| Borders | `border-default` #a9885d, `border-subtle` #e6cfa4, `border-sidebar` #d8b580, `border-primary` #793316, `border-focus` #2e5e78, `border-error` #b5341c |
| Actions | `action-primary` #af5016, `action-secondary` #e2b44f, `action-accent` #793316, `action-selected` #af5016 |
| Spacing | `space-2xs` 2, `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24 (px) |
| Radius | `radius-none` 0, `sm` 6, `md` 8, `full` 999 (px) |
| Text styles | Nunito: `Body/Default` 14/20, `Body/Strong` 14/20 bold, `Body/Small` 12/16, `Label/Default` 12/16, `Label/Strong` 12/16 bold. Fredoka: `Button/Default` 14/18 semibold, `Heading/H3` 15/20 semibold, `Brand/Site title` 44/48 bold, `Brand/Site title small` 28/32 bold |
| Effects | `Brick/Raised` (white inner shadow 0 2, dark drop shadow 0 4, no blur: the stud look), `Elevation/Popover` (0 4, blur 12), `Focus/Ring` (3 px ring #2e5e78) |

Step 1 reads the Foundations page in full: other headings (H1, H2) and tokens may exist that no component uses yet.

### Components (page `2:3`)

| Figma section | Component (node id) | Variants in Figma | Step |
|---|---|---|---|
| Icons | `Icon/Search` `3:3`, `Icon/Friends and chat` `3:4`, `Icon/Notifications` `3:5` (32 px, glossy) | — | 3 |
| | `Icon/Menu` `3:8`, `Icon/Close` `3:11`, `Icon/Chevron down` `3:14`, `Icon/Check` `3:17`, `Icon/Upload` `3:20` (24 px) | — | 3 |
| Buttons and tabs | Button `4:54` | Style: Primary, Secondary, Accent × Size: Medium, Large × State: Default, Hover, Focus, Disabled | 4 |
| | Tab `4:61` | State: Selected, Default, Hover | 4 |
| Display | Icon button `7:47` | State: Default, Hover, Focus | 4 |
| Form fields | Text field `5:20` | State: Default, Focus, Error, Disabled | 5a |
| | Text area `5:36` | State: Default, Focus, Error | 5a |
| | Select `5:62` | State: Default, Focus, Open | 5a |
| | Checkbox `5:79` | Checked: Off, On × State: Default, Focus | 5b |
| | Radio `5:87` | Selected: Off, On | 5b |
| | Upload field `5:108` | State: Empty, Uploading, Done | 5b |
| | Tag `5:116` | State: Suggested, Added | 5b |
| Display | Avatar `7:16` | Size: Small 24, Medium 40, Large 96 | 6 |
| | Notice `7:21` | Tone: Info, Error | 6 |
| | Speech bubble `7:34` | Tail: Bottom, Top | 6 |
| | Card header `13:90` | — | 6 |
| | Icon menu `7:71` | Device: Desktop, Mobile | 8 |
| Navigation and layout | Menu item `8:30` | State: Default, Hover, Current | 8 |
| | Side menu `8:103` | State: Unfolded, Overlay, Folded | 8 |
| | Header `8:152` | Type: Welcome, Member × Device: Desktop, Mobile | 8 |
| | Footer `8:175` | Device: Desktop, Mobile | 8 |
| | Background/Page `8:218` | Device: Desktop, Mobile | 8 |
| Room | Room picture `9:240` | — | Not in the toolkit (§7) |

That is 21 components plus the icons: well over the 10 the module asks for.

The **Screens** page (`2:4`) shows how they combine into the 4 v1 pages: the reference for the layouts of step 9 and the example page of step 10.

## 5. The steps, in order

The order follows the dependencies: tokens before anything that uses them, the gallery before the components so every component PR can be seen, small components before the ones made of them, layouts once their parts exist. The groups need buttons and fields first ([modules_and_workload.md](modules_and_workload.md) §6.3: "a small component list published early"), so those come right after the basics.

### Build first, then build when a page needs it

The steps split in two phases:

- **Build first (steps 0 to 5a).** What every group needs before writing any page: the tokens, the gallery, the icons, the buttons and the text fields. They are built in a row, then published to the team with a first short README (step 5a), so the groups stop styling their own buttons and fields.
- **Build when a page needs it (steps 5b to 10).** Each of these steps starts when the first page that uses it is being built, not before. That page is the first real use of the components, so they are built for an actual need, and the work of group B follows the pages instead of running ahead of them. The order of the table stays the order of dependencies: a step still waits for the ones it depends on.

Most of the "when needed" steps still come early, because the 4 pages of the v1 ([front.md](front.md) §5.1) already use them: the Welcome page needs the header and footer (8) and its layout (9), the profile page the avatar (6), the room page the side menu and icon menu (8), the add-a-content page the tags and the upload field (5b).

| Step | Sub-issue | Depends on | Size | When |
|---|---|---|---|---|
| 0 | #52 Docs: toy bricks approved, this spec | — | docs only | Build first |
| 1 | #53 Design tokens and fonts | 0 | S | Build first |
| 2 | #54 Gallery page `/kit` | 1 | S | Build first |
| 3 | #55 Icons | 2 | S | Build first |
| 4 | #56 Buttons: Button, Icon button, Tab | 3 | M | Build first |
| 5a | #57 Text fields: Text field, Text area, Select, form helpers | 4 | M | Build first, then publish |
| 5b | #58 Choices and upload: Checkbox, Radio, Tag, Upload field | 5a | M | With the add-a-content form or the account settings page |
| 6 | #59 Display: Avatar, Notice, Speech bubble, Card | 4 | M | With the profile page (avatar) or the chat (speech bubble) |
| 7 | #60 States: loading, empty, error, toast | 6 | M | With the first page that loads data from the API |
| 8 | #61 Navigation: Menu item, Side menu, Icon menu, Header, Footer, page background | 4, 6 | L: may split | With the Welcome page (header, footer) or the room page (side menu, icon menu) |
| 9 | #62 Page layouts | 8 | M | With the first page built in its layout, usually right after step 8 |
| 10 | #63 Mock data, example page and README | 9 | M | When a group starts a test page that needs data, at the latest once step 9 is done |

A step built "when needed" can also be split by component: if only the avatar is needed now, step 6 can deliver the avatar alone, and the rest of the step later.

Steps 5a and 6 only need step 4: if two people work on the toolkit, they can run in parallel. Step 7 waits for step 6, because `ErrorState` is built from `Notice`.

### Which effort level to use with Claude

For the steps built with Claude Code and Opus 5.5. The effort level sets how much the model thinks and checks, so it also sets the time and the tokens spent. **Default: `medium`**, because this spec already settles most of the difficult decisions (props, tokens, accessibility rules, "done when").

| Level | Use it when | Examples |
|---|---|---|
| `low` | There is nothing to decide | Renames, moving files, small text changes |
| `medium` | The task is clearly specified and mistakes are easy to see | Building a component from this spec |
| `high` | Several parts interact, or mistakes are easy to miss | Focus handling, routing, a bug with an unclear cause |
| `xhigh` | `high` was tried and fell short | A very hard bug, a large risky refactor |

If a result is wrong because the model lacked information, improve the prompt or this spec. If it had everything and reasoned badly, raise the effort.

The levels below are a starting point, not a measurement: adjust them as the steps go.

| Step | Effort | Why |
|---|---|---|
| 1 Tokens, 2 Gallery, 3 Icons | `medium` | Mostly transcription from Figma; `low` may be enough for the icons |
| 4 Buttons | `medium` | Only the keyboard behavior of `Tabs` is tricky, and tests cover it |
| 5a Text fields | `medium`, or `high` to design `Field` | Every form depends on the props of `Field` |
| 5b Choices, 6 Display, 7 States | `medium` | Small, independent components; check `useToast()` closely |
| 8 Navigation | `high` | Focus moving in and out, Escape, scroll lock, three states, mobile |
| 9 Layouts | `medium`, or `high` for the router change | It touches Merve's files and every page |
| 10 Mock data, example page, README | `medium` | Mostly assembly and writing |

- **One session per step**, with the effort set at the start (`/effort`): changing it mid-session can invalidate the prompt cache, which makes the next message cost more.
- **Review separately:** run `/code-review high` on the steps that matter most (5a, 8, 9). Do this before raising the effort of the build: a fresh review can catch what the first pass missed.
- **Compare with Figma by eye in `/kit`:** a visual mismatch is quicker to spot than to prevent with more thinking.

### Changes in the files of Merve (platform)

Three steps touch files that belong to Merve. `CODEOWNERS` still has placeholders, so GitHub doesn't ask for the review by itself: request it by hand on these PRs. Points 2 and 3 were agreed with Merve on Dec 22, with the conditions below.

| Point | The situation | Choice | When |
|---|---|---|---|
| 1. Gallery route | `/kit` must be registered in `app/router.tsx`, whose comment says "Groups don't edit this file" | Ask Merve to accept a one-line exception | Step 2 |
| 2. Footer | `app/layout/RootLayout.tsx` contains plain footer HTML, to be replaced by the styled `Footer` | **Agreed.** `Footer` keeps Merve's `LanguageSwitcher` (passed as a prop, styled with CSS or a `className`, no new switcher), the `/privacy` and `/terms` paths (contract with Amandine) and the `footer.*` texts | Step 8 |
| 3. Header and side menu | The comment of `RootLayout.tsx` says "No shared header", but [front.md](front.md) §4 and §6.1 give most pages the same header and side menu | **Agreed:** `AppLayout` is a parent route, and the pages are its children. Conditions: an error element keeps the header and side menu when a page fails, and the layout's data comes from a `loader` on that route, not from a hook that fetches (step 9). The same PR updates the comment of `RootLayout.tsx`, [platform/base-overview.md](platform/base-overview.md) (EN + FR) and the "Pages" part of [platform/contracts.md](platform/contracts.md) | Step 9 |

### Step 0. Docs

- `front.md` and `front.fr.md`: the toy bricks picture and design system are approved (Dec 20).
- This spec.

### Step 1. Design tokens and fonts

**Goal:** `tokens.css` holds the values of the toy bricks design system; nothing else changes yet.

- Read the Foundations page (`get_variable_defs` and `get_design_context` on page `2:2`), then rewrite `tokens.css` with every variable: new values for the existing names, new names added (§4). Remove the "cubadust 2004" comment.
- **Text styles** stay as `font` shorthands, as today: `--font-body: 400 14px/20px var(--font-body-family)`. Two families: `--font-body-family: 'Nunito', system-ui, sans-serif` and `--font-display-family: 'Fredoka', system-ui, sans-serif` (titles, buttons, headings).
- **Effects** become `box-shadow` tokens: `--shadow-brick-raised: inset 0 2px 0 #ffffff59, 0 4px 0 #30130859`, `--shadow-popover: 0 4px 12px #30130840`, `--focus-ring: 0 0 0 3px var(--color-border-focus)`.
- **Fonts are self-hosted**, not loaded from Google Fonts: a request to Google from every page would send the visitor's IP address to a third party, which the Privacy Policy would then have to declare (GDPR module). Add `@fontsource/nunito` and `@fontsource/fredoka` (or copy their `.woff2` files to `ui/fonts/` with a `fonts.css`), only the weights used (400, 700; 600, 700). Both fonts are under the SIL Open Font License: add them to `legal/credits.md`.
- **Contrast check:** every text color against the backgrounds it sits on, at least 4.5:1 (3:1 for text of 18.66 px bold and more). A pair that fails is raised in the PR, and fixed in Figma first.
- No TypeScript copy of the values: `tokens.css` is the only source, so the two can't drift apart. The gallery lists token names, not values.
- The current pages (upload field, footer, notes example) pick up the new look by themselves: check them in the browser.

**Done when:** `tokens.css` matches Figma, fonts load without any external request (Network tab), contrast pairs checked, credits updated.

### Step 2. Gallery page `/kit`

**Goal:** one page shows everything the toolkit has, and each later PR adds to it.

- `ui/gallery/GalleryPage.tsx`: a page with one section per family. In this step: colors (a swatch per color token, with its name, read with `getComputedStyle` so the value shown is the real one), text styles (a sample line per style), spacing, radius and shadows.
- `ui/gallery/routes.tsx` exports `kitRoutes` (`/kit`). `app/router.tsx` belongs to Merve (platform): adding `...kitRoutes` to it is a one-line exception to its "Groups don't edit this file" rule, to agree with Merve first.
- Each section is a small component (`ColorsSection`, `ButtonSection`…), so a later PR adds one file and one line.
- Available in every build, not linked from any menu: evaluators can open it to check the design system module (only fully demonstrable modules count, subject p. 11). Its texts are not translated: it is a tool, not a page of the site.

**Done when:** `/kit` shows every token of step 1, and the README (step 5a) says how to add a section.

### Step 3. Icons

**Goal:** every icon of Figma is a React component with an accessible name or hidden from screen readers.

- Export the 8 icons from Figma as SVG (`download_assets` or `get_design_context`) into `ui/icons/`. The 24 px interface icons (menu, close, chevron down, check, upload) are single-color: they use `currentColor`, so they take the text color. `icons/upload.svg` already exists: replace it with the Figma one.
- The three 32 px glossy icons (search, friends and chat, notifications) keep their colors. **License check first** ([front.md](front.md) §6.1): `chat_friends.png` and `search.png` were downloaded from Icon-Icons.com and stay under their authors' license. If the license allows use on the site, credit them in `legal/credits.md`; if not, redraw them in the same style, as `notifications.svg` was.
- One `Icon` component: `<Icon name="close" />`, decorative by default (`aria-hidden`), or `<Icon name="close" label={t('…')} />` for an icon that carries meaning alone. `name` is a union type, so a typo doesn't compile.
- Gallery: all icons with their names.

**Done when:** the 8 icons render in the gallery, single-color ones follow `currentColor`, licenses checked and credited.

### Step 4. Buttons: Button, Icon button, Tab

**Goal:** the actions every page needs. This step also sets up the test tooling (§3, Tests).

- `Button`: `variant` = `primary` | `secondary` | `accent`, `size` = `medium` | `large`, optional `icon` (an icon name shown before the text). The brick look is the `--shadow-brick-raised` token; on `:active` the brick goes down (shadow smaller, `translateY`), unless `prefers-reduced-motion`.
- `ButtonLink`: the same look on a React Router `<Link>`, for actions that change page. A link that looks like a button stays a link: right-click and open in a new tab still work.
- `IconButton`: a square 44 px button holding one `Icon`; `label` is required (it becomes `aria-label`). 44 px is also the minimum touch target.
- `Tabs`: a list of tabs with the WAI-ARIA tabs pattern (`role="tablist"`, arrow keys move between tabs, `aria-selected`). Used for example on the profile or the friends page.
- Tests: click, keyboard (Enter and Space on the button, arrow keys on the tabs), disabled does nothing, `type="button"` by default.

**Done when:** the three components are in the gallery with every variant, tests pass, and Testing Library is set up for the next steps.

### Step 5a. Text fields and form helpers

**Goal:** the forms of every group (profile, add a content, 2FA, account settings) are built from these. The layout follows `design/inspirations/elements_layout/forms.png` ([front.md](front.md) §6.1).

- `Field`: the shared wrapper. It renders the label above the field, the required mark or the "optional" mention, the hint, and the error message, and links them to the input (`useId`, `aria-describedby`, `aria-invalid`). The three fields below use it, so the rules live in one place.
- `TextField` (`<input>`), `TextArea` (`<textarea>`, with an optional character counter: `maxLength` shows "12 / 280"), `Select` (a native `<select>`, styled; the Figma "Open" state is the browser's own list, which keeps keyboard and phone support for free).
- `FormCard`: the card with a title bar of `forms.png` (it reuses `Card` from step 6 once it exists; until then it holds its own title bar, moved to `Card` in step 6).
- `RequiredLegend`: the line that explains the required mark.
- **Errors from Zod:** a small helper, `fieldErrors(zodError)`, turns a Zod error into `{ fieldName: message }`, so a page validates with the schema of `@ft/shared` and passes each message to its field. The **moderation AI refusal** ([front.md](front.md) §5.1) is shown the same way: the reason comes back from the API and goes to the field's `error`.
- Fields stay uncontrolled-friendly: they accept `value`/`onChange` or `defaultValue`/`name`, like the native elements, so both a `FormData` form and a React state form work.

- **First README and publication:** a short `ui/README.md` (how to import, the link to `/kit`, the rules of §3 a page must follow), then a message to the team that the first components are ready (modules_and_workload.md §6.3). Step 10 completes the README.

**Done when:** a form with each field, a required and an optional one, an error and a counter is in the gallery; tests cover labels, errors and the counter; the first README is written and the team is told.

### Step 5b. Choices and upload: Checkbox, Radio, Tag, Upload field

- `Checkbox` and `RadioGroup`: native inputs, restyled (the brick look on the box), with their label. `RadioGroup` takes a legend and options, inside a `<fieldset>`.
- `Tag`: `state` = `suggested` | `added`. A suggested tag is a button ("add this tag"), an added tag has a remove button. Used for the tags suggested by image recognition on the add-a-content page ([front.md](front.md) §5.1).
- `UploadField`: move to `ui/upload-field/`, restyle to Figma's three states (empty, uploading, done). Its props and behavior don't change (its `upload` callback still throws an `ApiRequestError` to refuse a file), so the add-a-content page of group D only needs its import path updated.

**Done when:** the four components are in the gallery, and the upload field still works on the add-a-content page.

### Step 6. Display: Avatar, Notice, Speech bubble, Card

- `Avatar`: `size` = `small` | `medium` | `large`, the image with `alt`, and a fallback when there is no picture (the member's initials on a colored brick). Optional online dot, for the "online status" of [front.md](front.md) §5.1.
- `Notice`: `tone` = `info` | `error`, a message in a box. `error` uses `role="alert"`, so screen readers read it when it appears.
- `SpeechBubble`: `tail` = `top` | `bottom`. Used by the chat (group C) and the hover labels of the room hotspots.
- `Card` and `CardHeader`: a surface with an optional title bar (`Card header` in Figma). `FormCard` of step 5a now uses it.

**Done when:** the four components are in the gallery with their variants, with tests for the avatar fallback and the notice's role.

### Step 7. States: loading, empty, error, toast

None of these is in Figma yet. They are built from the tokens and the step 6 components, then added to Figma so the file stays the reference.

- `Spinner` (with a hidden "Loading…" text and `role="status"`) and `Skeleton` (grey bricks in the shape of the content coming, for lists).
- `EmptyState`: an icon, a sentence and an optional action button ("No content yet. Add one").
- `ErrorState`: a `Notice` with a retry button, for a page whose data failed to load. `app/pages/RouteErrorPage.tsx` (Merve) can use it.
- `Toast`: a short message in a corner that goes away by itself ("Content saved"), with `role="status"`, a close button, and a `useToast()` hook to show one from anywhere. It is not the notifications dropdown, which belongs to group C (§5.2 of front.md).

**Done when:** the four states are in the gallery, the toast can be triggered there, and the loading text is read by screen readers.

### Step 8. Navigation: Menu item, Side menu, Icon menu, Header, Footer, page background

The biggest step. If its PR goes past ~400 lines, split it: 8a (menu item, side menu, icon menu) and 8b (header, footer, page background).

- `SideMenu`: a `<nav>` with sections, each with a heading and a list of `MenuItem` links ([front.md](front.md) §4). States: `unfolded` (beside the content), `folded` (a button in the top left corner of the room page) and `overlay` (opened over the page, on the room page and on phones). In overlay: Escape closes it, the focus goes into it when it opens and back to the button when it closes, and the page behind does not scroll.
- The side menu takes its links as props. The list of categories comes from the hotspot list of the room ([front.md](front.md) §4): the room page (Benjamin) owns that list and passes it in. The toolkit doesn't know the categories.
- `MenuItem`: a React Router `NavLink`, so the `current` state (`aria-current="page"`) is automatic.
- `IconMenu`: the icon menu of the room page and of the header (search, notifications, friends and chat, the member's avatar). Each item is a link or a button with a label shown on hover and focus ([front.md](front.md) §4). The notification count is a prop: group C feeds it.
- `Header`: `type` = `welcome` (logo and language switcher, passed as a prop like in `Footer`, `welcome.png`) | `member` (site title, tagline, icon menu, `left_side_menu_and_header.png`).
- `Footer`: the Privacy Policy and Terms of Service links and the language switcher, styled. `app/layout/RootLayout.tsx` (Merve) already renders the footer markup: it switches to this component in this PR (agreed with Merve, §5). What stays:
  - the links go to `/privacy` and `/terms`: these paths are a contract with Amandine's legal pages ([platform/contracts.md](platform/contracts.md));
  - their texts stay the `footer.*` keys of `common.json`;
  - the language switcher is Merve's `LanguageSwitcher`, passed in by `RootLayout` (`<Footer languageSwitcher={<LanguageSwitcher />} />`) and styled by the footer's CSS or a `className`. No second switcher: Merve's one saves the language choice, and later will save it to the member's account.
- `PageBackground` (`Background/Page` in Figma): the background of the pages, desktop and mobile.

**Done when:** each component is in the gallery, the side menu works with the keyboard only (open, move, close with Escape), and the mobile variants show below 768 px.

### Step 9. Page layouts

**Goal:** a test page is one layout plus content. The layouts follow the Screens page of Figma and [front.md](front.md) §4 and §6.1.

- `AppLayout`: the member header across the top, the unfolded side menu on the left, the page content on the right. On phones, the side menu becomes the overlay, opened from the header.
- `WelcomeLayout`: the welcome header, one centred card area (`welcome.png`).
- `RoomLayout`: the content (the room picture) fills the screen; the site title and the folded side menu in the top left corner, the icon menu in the top right corner. The room picture and its hotspots are not part of it: the room page passes them as children (§7).
- **The router adds `AppLayout` once** (agreed with Merve, §5). In `app/router.tsx`, it is the `element` of a parent route, inside `RootLayout`, and the pages are its `children`:

  ```tsx
  {
    element: <AppLayoutRoute />, // reads the loader's data, renders <AppLayout> with the page in <Outlet />
    loader: appLayoutLoader, // the member and the notification count
    children: [
      {
        // A page that fails shows the error page inside AppLayout: the header and side menu stay.
        errorElement: <RouteErrorPage />,
        children: [...socialRoutes, ...contentRoutes],
      },
    ],
  }
  ```

  A page can't forget the header and the side menu, and they stay in place when the member moves from one page to another. Pages don't wrap themselves in `AppLayout`.
- **The error element sits on a child route without a path**, as `router.tsx` already does for `RootLayout`. React Router shows an `errorElement` in place of the route that holds it: on the `AppLayout` route itself, it would replace the header and the side menu. If `appLayoutLoader` itself fails, the error goes up to the error element of `RootLayout`'s children, and the footer stays.
- **Welcome and the room stay outside this group**, each with its own layout (`WelcomeLayout`, `RoomLayout`). The other pages of group B (the profile, for example) go inside it, so `identityRoutes` has to be split in two lists.
- The layouts don't replace `RootLayout`: the footer stays there.
- **The layout's data comes from a loader, not from a hook that fetches.** `AppLayout` (toolkit) takes the member, the side menu links and the notification count as props, and knows nothing about the API. The route around it loads them: `appLayoutLoader`, in an `app-layout.data.ts`, the same rule as for pages in [platform/adding-a-feature.md](platform/adding-a-feature.md); `AppLayoutRoute` reads them with `useLoaderData()` and passes them to `AppLayout`. Both files sit next to `RootLayout` in `app/layout/` (Merve reviews). Until the API endpoints exist, the loader returns the mock data of step 10. The side menu links are not loaded: they come from the hotspot list of the room page (step 8).
- **Docs and comments updated in this PR**, as Merve asked. They say "No shared header: each kind of page has its own top area", which no longer matches [front.md](front.md) §4 and §6.1:
  - the comment of `app/layout/RootLayout.tsx`;
  - [platform/base-overview.md](platform/base-overview.md) and `base-overview.fr.md`: the `RootLayout.tsx` row, and a row for the new files of `app/layout/`;
  - the "Pages" part of [platform/contracts.md](platform/contracts.md) (and its French version): which pages go inside `AppLayout` and which stay outside it, and the split of `identityRoutes`.

**Done when:** the three layouts are in the gallery at desktop and mobile width, and match the Screens page of Figma.

### Step 10. Mock data, example page and README

**Goal:** a teammate who never opened the toolkit builds a test page from the README alone.

- `ui/mocks/`: example data, typed with the types of `@ft/shared` so it stays in line with the API: a few members (with and without avatar, online and offline), contents for each of the 7 categories ([database_schema.md](database_schema.md)), friend requests, notifications, the side menu links. Avatars and pictures are small images in `ui/mocks/images/`, made for the project or free of rights (credited). Mocks are for test pages and the gallery only: a real page fetches its data.
- **Example page:** `ui/gallery/ExamplePage.tsx`, at `/kit/example`, a page made the way a test page should be: its route is a child of `AppLayout` (step 9), and it contains a `FormCard` with fields and validation through a `@ft/shared` schema, a list of contents from the mocks, a loading and an empty state. Short, commented, made to be copied.
- `ui/README.md`, completed from the first version of step 5a (English and French, like the other docs): how to import, the list of components with one line each and a link to `/kit`, the rules of §3 a page must follow (tokens only, no hard-coded text, labels on icon buttons), how to add a component (folder, test, gallery section, `index.ts`), and who to ask.
- Link the README from [platform/adding-a-feature.md](platform/adding-a-feature.md), step 7 (Page).

**Done when:** the example page runs, the README covers the import, the components, the rules and how to add one, and the team is told the toolkit is complete.

## 6. After the steps

- **Code Connect** (optional): link each Figma component to its React file, so Figma shows the real code. Worth it if the design keeps changing; skippable otherwise.
- **Galaxy menu** ([front.md](front.md) §4): an extra, built only if there is time, from `MenuItem` and `Icon`.
- **Visual checks:** screenshots of the gallery compared between two versions. Only if regressions become a problem: it adds tooling to explain.

## 7. Out of the toolkit

- **The room picture and its hotspots.** They belong to the room page (`features/room/`, Benjamin): the hotspot list, the SVG polygons and the picture are product code, not reusable components ([front.md](front.md) §2, §3.3). The toolkit gives the room page its frame (`RoomLayout`) and its pieces (`SpeechBubble` for the hover labels, `SideMenu`, `IconMenu`).
- **Data fetching.** Components never call the API. Pages and their `*.data.ts` files do ([platform/adding-a-feature.md](platform/adding-a-feature.md)).
- **Dark mode.** The design system has a light theme only ([front.md](front.md), Dec 9).
- **A UI library** (MUI, Chakra…) or **Storybook.** They would add a lot of code and tooling to explain at evaluation; the gallery page does the job of Storybook with plain React.
