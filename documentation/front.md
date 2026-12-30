**English** · [Français](front.fr.md)

# What is this doc

Specs for the front. 

# Decisions

**Decisions (Nov 24)**

| | MVP | If there is time |
|---|---|---|
| Room | 2D pixel-art image with clickable hotspots (§2, §3) | 3D room, built by Matthieu (§1) |
| Menu | Simple text menu, one link per category (§4) | Galaxy menu: category icons orbit like planets (§4) |

Both extras read the same hotspot list as the MVP, so they never block it.

**Decisions (Dec 9)**

- The v1 of the site has 4 pages: welcome with sign-up and log-in, create and edit profile, showcase room, add a content (§5).
- On the room page, only the site title (top left) and an icon menu (top right) sit on the room image (§4).
- The design system has a light theme only. We choose it by comparing several prototypes (§6).
- The treasure chest (custom categories) comes after the modules. The MVP has the 7 fixed categories (§4).

**Decisions (Dec 10)**

- One side menu leads to every page of the site, on every page except Welcome. On the room page it is folded in the top left corner, next to the site title. It replaces the text menu of Nov 24 (§4).

**Decisions (Dec 11)**

- The room picture follows the layout of the hand-drawn draft (§3.1).
- We generate one room picture per style: pixel art, lo-fi illustration, 3D render and toy bricks, then pick one. Pixel art, chosen on Nov 24, becomes one of the four (§3.2).
- Whatever its style, the room is a cosy, warm place for a winter cocooning session: a warm palette, the sun through the window and the fire in the fireplace (§3.1). The design system then takes its colors from the tones of the chosen picture (§3.2).
- A black cat and a view of a lake and mountains are added to the draft (§3.1).
- The bookshelf changes order from the draft: books on the top two shelves, movies on the 3rd, video games on the 4th (§3.1).
- The design system is not chosen yet. Its colors must match the room picture: we first look for a cosy living room color palette (§6).
- On phones, the room page keeps the room picture (§4).
- The Welcome page stays a copy of the Twitter 2008 welcome page (`welcome.png`, §6.1).
- The moderation AI checks texts only: chat messages, profile texts and the texts of contents. A flagged text is refused, with the reason (§5.1).

**Decisions (Dec 12)**

- The ceiling is out of the picture: the left wall and the window wall go up to the top edge, for a more immersive room. A new sketch, redrawn from the draft, is now the layout to follow (§3.1).
- Two rugs, string lights around the window and three objects on the desk (a pot of pencils, a cup of hot tea, a small lamp) are added to the room. The handheld console can look like a Game Boy, without its logo or its name (§3.1).

**Decisions (Dec 20)**

- The room picture is the toy bricks one: `design/prototypes/showcase_room/lego_v2.png` (§3.2).
- The design system is the Toy bricks room prototype: https://www.figma.com/design/8y3gcvJmxqYaaiKc65vmYI (§6). It ends the comparison of prototypes decided on Dec 9.

**Decisions (Dec 29)**

- Members add a content only with the "Add content" button of the menu (§4). In the room, they only browse contents.

Details and reasons: [decision 0006](decisions/0006-accounts-and-room-access.md).

- An account is needed to view a room, even a public one. In this doc, a "visitor" is a member in someone else's room (§5.1).
- The log-in form has a "Forgot your password?" link (§5.2).
- 2FA comes with recovery codes (§5.1, §5.2).

**Decisions (Dec 30)**

- The display name has one limit everywhere: 50 characters, `DISPLAY_NAME_MAX_LENGTH` in `@ft/shared`. The profile already uses it, and the sign-up form must use the same constant (§5.1).
- The galaxy menu, if there is time, is for the mobile version only (§4). Larger screens keep the room picture and the side menu.

# Front: details

Context: subject p. 9 requires a "frontend that is clear, responsive, and accessible across all devices". Evaluators ask every team member to explain their code (p. 2-3, p. 6), and only fully demonstrable modules count (p. 11).




## 1. Why 2D is easier to explain than 3D

**2D (a flat picture, whatever its style: §3.2)**
- Model: a background image + a list of clickable zones. Each object (vinyl player, bookshelf...) has a position, a label and a target page.
- Few concepts: coordinates, scaling, hover and click events.
- Debugging is visual (a misplaced zone is seen immediately).
- The art is separate from the code (the room is just a PNG / SVG).

**Low poly 3D (e.g. React Three Fiber)**
- Needs a scene, camera, lights, meshes, materials, a render loop, raycasting for clicks, glTF model loading.
- Vibe-coded 3D code tends to be dense and hard to justify line by line.
- Extra topics to explain: performance, model size, mobile devices.

**Isometric 3D**
- Either a real 3D scene with an orthographic camera (same complexity as low poly), or 2D sprites sorted by depth with non-obvious math.
- Hardest to justify.

**Trade-off and decision**
- Only real 3D can validate the Major module "advanced 3D graphics with Three.js / Babylon.js" (2 pts, p. 17).
- 14 points are reachable without it, so 3D is an optional upgrade.
- **Decision: 2D for the MVP. If there is time, Matthieu builds a 3D version of the room** (e.g. React Three Fiber). It would count as a bonus module, but the bonus is capped at 5 points, so it only adds points if the buffer modules do not already fill that cap (see [modules_and_workload.md](modules_and_workload.md)).
- Keep the clickable objects as data (`{id, label, x, y, w, h, route}`) so the 3D scene can reuse them: only the room view changes, not the data or the pages behind it.

## 2. Stack options for the 2D version (with React)

### Option 1: Image + DOM / SVG hotspots (recommended)

The room is a PNG or SVG, and each object is a positioned `<button>` on top.

```tsx
const objects = [
  { id: 'vinyl', label: 'Music', x: 12, y: 58, w: 14, h: 12, route: '/music' },
  { id: 'shelf', label: 'Books', x: 60, y: 20, w: 20, h: 35, route: '/books' },
];

function Room() {
  const navigate = useNavigate();
  return (
    <div className="room">
      <img src="/room.png" alt="Your cosy living room" />
      {objects.map(o => (
        <button
          key={o.id}
          aria-label={o.label}
          onClick={() => navigate(o.route)}
          style={{ left: `${o.x}%`, top: `${o.y}%`, width: `${o.w}%`, height: `${o.h}%` }}
        />
      ))}
    </div>
  );
}
```

- Positions in percentages + CSS `aspect-ratio` on the container: hotspots scale with the screen.
- Hover, tooltip and glow effects in plain CSS. Only a pixel-art picture would need `image-rendering: pixelated` (§3.2): the chosen toy bricks picture does not.
- Real DOM buttons: keyboard and screen-reader accessibility work out of the box.
- React Router for navigation. The same `objects` array drives the categories of the side menu (§4).

### Option 2: Layered sprites + CSS animation

- Same structure, but each object is its own transparent PNG or sprite sheet.
- Allows animation (spinning record, flickering lamp) with CSS `steps()` animations.
- Still plain React and CSS.

### Option 3: Canvas / Phaser / PixiJS

- Everything is drawn on a `<canvas>`: useful for walking characters or complex animation.
- Canvas content is invisible to screen readers, so a parallel DOM layer would be needed for accessibility.
- Overkill for a showcase room with clickable objects.

## 3. The room picture

The room is one picture. A sketch, redrawn from a hand-drawn draft, sets what is in the room and where (§3.1). Four style models give four versions of it, and the toy bricks one is chosen (§3.2). The clickable zones then follow the objects of the chosen picture (§3.3).

### 3.1 Layout and mood

Three pictures in `design/inspirations/showcase_room/` set the layout:
- `showcase_room_sketch_v2.png` is the layout to follow. Every room picture has the same objects in the same places.
- `showcase_room_sketch.png` is the first version of the sketch, without the rugs, the cat, the chair, the string lights and the small objects on the desk.
- `showcase_room_draft.jpeg` is the original pencil draft, with notes in French. The sketch is redrawn from it, with four changes: no ceiling, no notes, the shelves of the bookshelf in their new order (see the table), and a 16:9 format.

Two things are not drawn in the sketch and are added in the picture: the subject of the painting, and the lake with mountains seen through the window.

**Mood**
- A really nice, cosy living room, made for a winter cocooning session. The mood is the same in every style (§3.2), from pixel art to the 3D render.
- A cosy, warm palette, with tones such as honey and walnut wood, amber, terracotta, deep red and cream. Cold colors only appear outside, in the winter view through the window: they make the inside feel even warmer.
- Two warm lights strengthen the mood: the sun rays through the window and the fire in the fireplace. The string lights and the desk lamp only add small glows.

**Camera and light**
- One-point perspective: we stand in the room, facing the back wall. The back wall is seen from the front, the left wall recedes at an angle, and the right wall is out of view.
- The two walls fill the picture up to its top edge: the ceiling is out of view, so we feel inside the room. The floor only takes the bottom fifth: wooden parquet, the boards running toward the back wall.
- Light: a low winter sun. The note on the draft says "a beautiful autumn or winter sun filtering through the panes"; we keep winter. Its rays cross the room and leave patches of light on the floor. The fire adds a warm glow at the bottom left, where the cat lies.

**Objects, from left to right**

| Where | Object | Category |
|---|---|---|
| Left wall, top half | A large impressionist painting, in landscape format. The note says "for example": another painting style is possible | Paintings |
| Left wall, under the painting | A fireplace with a fire burning in it. On its mantelpiece, at about mid-height: an incense holder with a smoking stick, a small seated Buddha statue on a round base, and a candle | Meditation (the objects on the mantelpiece) |
| Floor, next to the fireplace | A patterned rug in warm colors, with a black cat lying on it, in the warmth of the fire | None |
| Back wall, top left | Three small photo frames in a loose group: two side by side, the third under the right one | Photography |
| Floor, left of the desk | A vintage desk chair | None |
| Back wall, centre right | A large window with two leaves and the handles in the middle, 8 panes (4 × 2). A curtain rod across the top, one curtain gathered on the right. Through the panes: a lake, with snowy mountains in the background. String lights hang around the window | None: it is the light source |
| Under the window, on the left | A wooden desk: knee space on the left, a column of three drawers on the right, a row of drawers under the top | None |
| On the desk, in the middle, in front | A typewriter with a sheet of paper | None |
| On the desk, around the typewriter | At the back, close to the wall: a pot of pencils on the left, and on the right a vintage lamp with a fringed shade (its model is `lamp.jpeg`, without the cable). In front, just to the right of the typewriter: a cup of hot tea | None |
| Right of the desk | The hi-fi: a turntable on a tall cabinet full of vinyl records, between two speakers on low stands | Music |
| Right edge, top two shelves | A tall bookshelf facing us, from the floor to about three quarters of the height of the picture, with a flower in a pot on top. Top shelf and 2nd shelf: full rows of books | Books (one zone for the two shelves) |
| Bookshelf, 3rd shelf | A vintage film projector with two reels, a popcorn bucket, and a few movie DVDs on the right | Movies |
| Bookshelf, 4th shelf | Two small video game figurines and a handheld game console that looks like a Game Boy | Video games |
| Bookshelf, bottom, at floor level | A treasure chest: domed lid, wooden boards, a lock | Treasure chest, after the modules (§4) |
| Floor, bottom right | A second patterned rug, in the same warm colors | None |

Each of the 7 categories has one object. The chest waits for its hotspot (§4).

**Rules for every room picture**
- Same layout in every style: only the style changes, so we compare styles and nothing else.
- Landscape 16:9, the shape of most computer screens. The sketch is already in this format.
- The two top corners stay calm: the site title and the folded side menu cover the top left corner, the icon menu the top right one (§4). No clickable object under them.
- One camera angle for the whole room (§3.3).
- Each clickable object (the 7 category objects) is fully visible: nothing stands in front of it, the cat and the chair included, and it does not overlap another one, so it gets its own clickable zone. The bookshelf holds three zones: books (the top two shelves), movies and video games. They must be clearly apart.
- No logo, no brand name, no trademarked character. The draft names Mario and Luigi: the picture shows generic figurines instead. The handheld console can look like a Game Boy, without its logo or its name. Book spines and DVD cases are blank.

### 3.2 Styles: one prototype per style

The four pictures of `design/inspirations/showcase_room/design/` are style models. Each one inspires one room picture, with the layout of §3.1. We generate the four, compare them, and pick one (or mix two). Like the screenshots of §6.1, they are references only: nothing from them goes into the site. Each model gives its way of drawing; the colors always follow the warm palette of §3.1.

| File | Style | Take from it | Leave out |
|---|---|---|---|
| `pixel_art.png` | Pixel art | Big square pixels (the model is 240 × 240 pixels, scaled up 20 times), a small palette (the model has 14 colors), flat colors without gradients, dark plum outlines instead of black | Its cool tones (sage green, dusty blue, mauve): our palette is warm. Its flat front view: the room keeps the perspective of the sketch. The shop, its signs and its balloons |
| `lofi.png` | Lo-fi illustration, the cosy style of "lo-fi music" videos | A painted digital illustration with clean shapes, warm light inside against cold blue outside (here, the winter view through the window), string lights, plants, a rug, a cosy clutter | The night: our light is a low winter sun (§3.1). The record shop, the texts of the thumbnail |
| `3D.png` | 3D render | The look of a video game from the early 2000s, not of a modern render: simple shapes with visible flat faces, small and slightly blurry photo textures (worn wood, metal, tiles), shadows painted on the surfaces, one strong light with a visible beam and dust in the air (here, the sun through the panes, with the fire as a second, warmer light) | The dark, dirty atmosphere and its grey tones: our room is warm and sunny. The paper menu, which is part of the game's interface |
| `Lego.png` | Toy bricks | A room built from plastic toy bricks with studs: shiny plastic, toy figurines | Its bright primary colors (blue, yellow, red): our bricks take the warm palette. The brand's logo and its minifigures (trademarks). The website around it |

- The 3D render is still a flat picture, a PNG that only looks 3D. It is not the real 3D room of §1, which Matthieu builds if there is time. The clickable zones work the same way on the four pictures.
- Only the pixel-art picture needs integer scaling and `image-rendering: pixelated` (§2, §3.3).
- The room and the design system are picked together: the icon menu and the side menu sit on the room picture (§4), so their styles must go well together. They were: the chosen design system, Toy bricks room, takes its colors from the toy bricks picture (§6).
- The four pictures are stored in `design/prototypes/showcase_room/`, one file per style, next to `prompts.md`: the four prompts that generate them, with how to use them.

**Chosen (Dec 20): toy bricks.** The room picture of the site is `design/prototypes/showcase_room/lego_v2.png`, the second version of the toy bricks picture. The clickable zones (§3.3) follow its objects. `lego.png`, the first version, and the three other styles stay as a record of the comparison.

### 3.3 Perspective and clickable zones

- The image is just pixels, so it can be drawn in isometric, one-point perspective or three-quarter view. The code does not change.
- Angled objects fit badly in rectangles. Two fixes:
  - **SVG polygons** over the image (cleaner, recommended):
    ```tsx
    <svg viewBox="0 0 1600 900" className="room-overlay">
      <a href="/music" aria-label="Music">
        <polygon points="320,540 410,500 470,540 380,585" />
      </a>
    </svg>
    ```
    Data becomes `{ id, label, points, route }`. The `viewBox` keeps it responsive.
  - Rectangles with `clip-path: polygon(...)` (the focus outline gets clipped too).
- Boxy objects seen from the front can keep plain rectangles.
- In the sketch (§3.1), everything on the back wall and in the bookshelf faces us: rectangles are enough. The painting and the fireplace stand on the left wall, at an angle: they need polygons.

Things to watch:
- **Overlap / depth:** order the zones back to front in the DOM so the front object wins the click.
- **Hover highlight:** needs either a cut-out PNG per object aligned with the background, or a CSS outline / glow on the polygon.
- **Art consistency:** one camera angle for the whole room (AI-generated images often mix angles).
- **Pixel-art scaling (pixel-art style only):** avoid non-integer scaling (blur / distortion), or export at a higher resolution.
- **Mobile:** a wide image becomes small on a phone, so the side menu is the main navigation there (§4).
- **Finding polygon coordinates:** open the image in an editor, or use a small helper that logs click positions as percentages.

## 4. Room page and menus

**Room page layout**
- The room image fills the page. Only three things sit on top of it: the site title and the side menu, folded, in the top left corner, and the icon menu in the top right corner.
- The icon menu leads to the pages that have no object in the room: search, notifications, friends and chat, and the member's avatar, which opens their profile, the account settings and log out (§5). Categories are never in it: they are objects in the room, and links in the side menu.
- Each icon is a real link with a label, shown on hover and focus, so the menu works with the keyboard and screen readers.

**Side menu**

Decision (Dec 10): one side menu leads to every page of the site. It is the same component on every page except Welcome: unfolded on the left, under the header, on most pages (layout in §6.1), and folded in the top left corner of the room page, so the room keeps the whole screen until the member opens it.

- It holds the "Add content" button, the only way to add a content, the 7 categories (books, movies, music, meditation, photography, video games, paintings), then the other pages of §5 (search, friends and chat, profile, account settings...). The categories are generated from the hotspot list, so the room and the menu always show the same ones. The treasure chest is not in the MVP (see below).
- A plain `<nav>` with lists of links: it works with the keyboard and screen readers without extra effort.
- It is the main navigation on phones, where the room image becomes small. On larger screens, the room is a richer way to reach the categories, and the side menu makes sure no page can only be reached by clicking the image.
- On the room page, it repeats some links of the icon menu (search, friends and chat). That is fine: the icons are shortcuts.

**If there is time: galaxy menu (mobile version only)**
- It is a more fun way to browse the categories on phones, where the room picture is small. The side menu stays next to it, for the other pages.
- The member's avatar sits in the centre, and the category icons orbit around it like planets, on one or two rings.
- Built with CSS (or SVG) animations: each planet is a positioned element rotating around the centre. No game engine needed.
- Each icon stays a real link with a label, always shown because a touch screen has no hover, so it stays accessible.
- Respect `prefers-reduced-motion`: the orbits stop and the icons stay in place.
- If it is not ready in time, the side menu already lists the categories. Nothing else depends on it.

**After the modules: treasure chest**
- The chest would let members add their own categories (singing, theatre...).
- It waits until the modules are done. Each category has its own fields, checked by its own schema (see [database_schema.md](database_schema.md)). A custom category would need a form designed by the member, validation without a fixed schema, and its own search filters.
- The database would not need to change at runtime: the `details` JSONB column can hold free fields. The cost is in the forms, the validation and the search.
- Simplest version, when it comes: one "other" type that uses only the shared fields, plus a category name chosen by the member.
- The chest stays in the room artwork, so the image does not change when it comes. It gets its hotspot only once it is built.

## 5. Pages

Pages identified on Dec 9. The v1 is the first version of the site we build: 4 pages. The other pages come from the mandatory part and the chosen modules ([modules_and_workload.md](modules_and_workload.md)): without them, the module cannot be validated.

Every page ends with a footer: links to the Privacy Policy and the Terms of Service, and the language switcher.

### 5.1 Main pages

| Page | What it does | Needed by | v1 |
|---|---|---|---|
| Welcome | Presents the site and holds the sign-up and log-in forms. In the sign-up form, the display name follows the same rule as in the profile: 1 to 50 characters, with `DISPLAY_NAME_MAX_LENGTH` from `@ft/shared` | Mandatory part (auth), OAuth 2.0 | Yes |
| Create and edit profile | One page: empty when the member creates their profile, filled with their current info to edit it. Includes the avatar upload. Its texts are checked by the moderation AI: a flagged text is refused, with the reason | Standard user management, Content moderation AI | Yes |
| Showcase room | The room image, with the site title and the icon menu (§4). Visitors see the same page in read-only mode: the owner's name, no add buttons, and only if the room's visibility allows it (public, meaning every member, friends only or private) | The product (not a module) | Yes, own room only. Visitor mode comes later |
| Add and edit a content | A form to add a content to one category (art medium): the shared fields, then the fields of its category. Shows the upload progress, a preview, a delete button and the tags suggested by image recognition. The same page, filled in, edits a content. Its texts are checked by the moderation AI: a flagged text is refused in the form, with the reason | File upload, Image recognition, Content moderation AI | Yes, add only. Edit comes later |
| Content list | One page per category: its contents, each with a short description. One page template serves every category | The product | No |
| Content detail | A long description of one content. Maybe not in the MVP, but the add form already collects the detailed info, so the page can come later | The product | No |
| Profile | Any member's info: avatar, name, online status, a button to add or remove them as a friend, and a link to their room, hidden when the room is closed to the member who looks at the profile. On your own profile, an Edit button leads to the edit page | Standard user management, User interaction | No |
| Friends and chat | The member's friends with their online status, the friend requests (received and sent), and the chat. A chat message flagged by the moderation AI is refused and its author warned | User interaction, Real-time, Content moderation AI | No |
| Search | Finds rooms, members and contents by category or tag, with filters, sorting and pagination. It is also how members find other rooms | Advanced search | No |
| Account settings | The private settings, apart from the public profile: password, room visibility, 2FA setup with its recovery codes, and the GDPR actions (request, export and delete your data) | 2FA, GDPR | No |
| Privacy Policy | Real content, not a placeholder. Linked from the footer of every page | Mandatory part: the project is rejected without it | No |
| Terms of Service | Same rules as the Privacy Policy | Mandatory part: the project is rejected without it | No |

### 5.2 Small screens

These are states or panels rather than full pages, but each one needs a design. None of them is in the v1.

| Screen | What it does | Needed by |
|---|---|---|
| 2FA code | Asks for the code from the authenticator app after the password, at login. A link lets the member use a recovery code instead | 2FA |
| Forgotten password | Two steps: ask for the email, then choose a new password from the link received by email. The first step never says whether the email has an account | The product |
| Return from 42 | Shown while the 42 login finishes, with an error message if the member refused access, or if the email already has an account (log in with the password instead) | OAuth 2.0 |
| GDPR confirmation | Where the link in the confirmation email leads: confirms the export (and gives the download) or the deletion | GDPR |
| Notifications | A dropdown under the bell icon of the icon menu, updated live | Notifications |
| Errors | Page not found, room not accessible (private or friends only), and an offline page for the installed app | The product, PWA |

## 6. Design system prototypes

The Custom design system module (Minor, subject p. 12) asks for at least 10 reusable components, a color palette, typography and icons. Before building it, we compared eight prototypes, and chose Toy bricks room on Dec 20 (see the end of this section).

- The first six prototypes each start from one picture of `design/inspirations/design_system_inspirations/` (§6.1). The last two start from a room picture instead (§3.2): `pixel_art.png` and `lego.png` in `design/prototypes/showcase_room/`. Their colors are picked from the picture, and their fonts and component style follow its way of drawing.
- Each one shows the 4 v1 pages (§5), built only from its own components, so we judge the style on real pages and not on a list of components.
- All prototypes share the same page layouts, taken from `design/inspirations/elements_layout/`, and the same icon style, taken from `design/inspirations/icons/` (§6.1). Only the colors, typography and component style change from one prototype to the next.
- Light theme only: no dark mode.
- The six prototypes made from a website screenshot use a mockup room image, as the room picture was not chosen when they were made. The two prototypes made from a room picture show their own picture.
- Prototypes are made in Figma, one file per prototype. The Figma files are the originals; this document keeps their links:
  - Twitter 2008: https://www.figma.com/design/1Z1490G7u4EmAY5Ua873Dx
  - CSS Zen Garden 2003: https://www.figma.com/design/zl26ifbfQtLtE7cjUytsue
  - cubadust 2004: https://www.figma.com/design/mcnYPcC0S7jZoD5dX224Nb
  - cubadust 2007: https://www.figma.com/design/A5hCWuuwkBu1sjTwd7NCZE
  - CSS Zen Garden 2003 Blue: https://www.figma.com/design/nnqHn5dtfOwlhMLVFpMv8n
  - CSS Zen Garden 2003 Orange: https://www.figma.com/design/mKCTBLlp6DidqvINQvmnFV
  - Pixel art room: https://www.figma.com/design/tRaHFXfxqnjhX1RTQd5VRl
  - Toy bricks room: https://www.figma.com/design/8y3gcvJmxqYaaiKc65vmYI
- Each file has four pages: Cover, Foundations (colors, typography, spacing, effects, icons), Components, and Screens (the 4 v1 pages in a desktop version, 1440 px wide, and a mobile version, 390 px wide, plus the room page with its side menu open).
- The seven other prototypes are copies of the Twitter 2008 file with their own colors, fonts and component style, so they share its components and page layouts.
- **Chosen (Dec 20): Toy bricks room** (https://www.figma.com/design/8y3gcvJmxqYaaiKc65vmYI). It is the design system of the site: its colors, typography, components and icons are the ones we build as React components. Its room is the approved picture, `lego_v2.png` (§3.2): where the Figma file still shows `lego.png`, `lego_v2.png` replaces it. The seven other files stay as a record of the comparison.

### 6.1 Inspiration pictures

The pictures are in `design/inspirations/`. Three folders with different roles guide the design-system prototypes; the fourth, `showcase_room/`, guides the room picture (§3). The screenshots are references only: their logos, photos and texts never go into the site.

**`design_system_inspirations/`: the look.** Each picture inspires one prototype: its color palette, typography and component style, not its layout or its icons. There are 6 pictures, all screenshots of websites from 2003 to 2008: three CSS Zen Garden designs (`CSS_Zen_Garden_2003.png`, `CSS_Zen_Garden_2003_blue.png`, `CSS_Zen_Garden_2003_orange.png`), two versions of cubadust (`cubadust_2004.png`, `cubadust_2007.png`) and Twitter (`twitter_2008.png`).

**`elements_layout/`: where the elements sit.** Each picture shows where the elements go on the screen, for a whole page or for one part of a page. It guides the layout of every prototype, never its colors, typography or content style.

- The Welcome page follows `welcome.png` as a whole.
- Every other page, except the Showcase room, has the header and the left side menu of `left_side_menu_and_header.png`, with the page content on the right.
- Inside that content, forms follow `forms.png` and the list of contents follows `content_list.png`. These two pictures are cropped to the part to follow: they say nothing about the rest of the page.

| Picture | Used for | Layout shown |
|---|---|---|
| `welcome.png` | Welcome | Logo top left, language switcher top right. One card: the presentation and a big sign-up button on the left, the log-in form on the right. Footer links at the bottom. Same picture as `twitter_2008.png` |
| `left_side_menu_and_header.png` | The header and the left side menu of every page, except Welcome and Showcase room | A header across the page: the site title on the left, a short tagline on the right. Below it, a menu column on the left: a few sections, each with a heading and a list of links. The page content fills the rest of the width |
| `forms.png` | The forms only (create and edit profile, add a content), not the page around them | The form in a card with a title bar. One field per line, with its label above it. Required fields are marked and a legend explains the mark; optional fields say so in their label. A big text area with a character counter under it. The button at the bottom left |
| `content_list.png` | The part of the Content list page that lists the contents, not the page around it | A list under a title bar. One content per row: its picture on the left; its title, its creator and small action buttons on the right. A dotted line between two contents |
| `responsive_menu.png` | Galaxy menu, mobile version only (§4) | The items orbit around a central logo, each with its label. Legal links at the bottom |

The Showcase room page has no layout picture: the room image fills the page, with the site title and the folded side menu in the top left corner, and the icon menu in the top right corner (§4).

**`icons/`: the icon style.** Every prototype draws its icons in the style of these models, whatever its colors: the glossy style of the late 2000s known as Frutiger Aero, with bright gradients, a white shine and a soft shadow. There is one model for each icon of the icon menu (§4), except the avatar, which is the member's own picture.

| File | Icon | Source |
|---|---|---|
| `chat_friends.png` | Friends and chat | "Msn messenger" icon by Double-J Design, on [Icon-Icons.com](https://icon-icons.com/authors/42-double-j-design) |
| `search.png` | Search | "Xmag search find export" icon by Everaldo, on [Icon-Icons.com](https://icon-icons.com/authors/28-everaldo) |
| `notifications.svg`, `notifications.png` | Notifications | Drawn for the project in the same style: a gold bell with an aqua clapper. The SVG is the editable source |

The two downloaded icons stay under their authors' license: check it before either file goes into the site.

## 7. Evaluation talking points

- "The room is a picture, and each clickable object is a rectangle or polygon stored in a list."
- Accessibility (WCAG 2.1 AA Major module) is satisfied by real buttons / links with labels, not by canvas.
- Limitation to mention: the room is fixed, so users cannot rotate or move around it (unlike real 3D).
- The 3D room and the galaxy menu are extras: they reuse the hotspot data, so the MVP never depends on them.
