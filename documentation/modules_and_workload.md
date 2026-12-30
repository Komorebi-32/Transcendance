**English** · [Français](modules_and_workload.fr.md)

# What is this doc

The modules we chose for the project and the estimated workload, for a team of 4. The analysis of every possible module (and why the others were not chosen) is in [modules_analysis.md](modules_analysis.md).

Sources: `en.subject.transcenDANCE.pdf` (v21.1), [modules_analysis.md](modules_analysis.md), `ft_transcendence Architecture and Tech Stack Proposal-1.pdf` (Merve, Nov 10 2026). Last update: Dec 30 2026.

# Modules and workload

Goal: reach the **14 required points** (Major = 2, Minor = 1) with modules that fit our idea, a **showcase room** where each member shares books, films, music, photos, games and paintings through clickable objects in a cosy room, drawn as one 2D picture. On top of that, we plan **7 buffer points**: they protect the 14 if a module fails at evaluation, and they earn the bonus (5 points at most).

## 1. How to read the estimates

- **1 p-day (person-day) = 6 hours of focused work**, for one developer who is still learning the stack. It includes tests and being demo-ready.
- Each module has a range (e.g. 4-6). Totals use the **midpoint** (5). Every figure has a margin of about ±50%: it is a planning aid, not a promise.
- Hours per person = p-days × 6 ÷ 4 people. Calendar weeks assume the whole team works in parallel, 5 days a week, and add a +30% margin for integration, blocked dependencies and evaluation preparation.

## 2. Chosen modules

### 2.1 Core: the 14 required points

| Module | Type | Pts | p-days (range) | Used in totals | What it covers |
|---|---|---|---|---|---|
| Frameworks, front + back | Major | 2 | 6-10 | 8 | React + NestJS, both in TypeScript: project setup, shared types, auth session wiring, learning curve |
| Real-time features (WebSockets) | Major | 2 | 4-6 | 5 | Presence in a room, live chat, visitors seeing new contents appear |
| User interaction | Major | 2 | 6-8 | 7 | Chat, profiles, friends |
| Standard user management | Major | 2 | 4-6 | 5 | Profile editing, avatar, friends with online status, profile page |
| ORM | Minor | 1 | 1-2 | 1.5 | Database access through typed models |
| File upload and management | Minor | 1 | 4-6 | 5 | Photos and artworks: validation on both sides, access control, preview, progress, delete |
| OAuth 2.0 | Minor | 1 | 1-3 | 2 | Login with 42 (or Google, GitHub). The first login creates the account; it is never linked to an existing email account ([decision 0006](decisions/0006-accounts-and-room-access.md)) |
| Custom design system | Minor | 1 | 4-6 | 5 | The visual identity of the site: 10+ reusable components, palette, typography, icons |
| Advanced search | Minor | 1 | 3-4 | 3.5 | Find rooms, members and items by category or tag, with filters, sorting and pagination |
| Image recognition and tagging | Minor | 1 | 3-5 | 4 | Automatic tags on uploaded photos and paintings, which feed the search |
| **Total** | | **14** | **36-56** | **46** | |

The proposal planned an Advanced 3D room (2 pts). We build the room in 2D, so Advanced search + Image recognition replace it: the tags feed the search, so the two modules support each other.

### 2.2 Buffer: 7 extra points

| Module | Type | Pts | p-days (range) | Used in totals | What it covers |
|---|---|---|---|---|---|
| Multiple languages | Minor | 1 | 2-3 | 2.5 | At least 3 languages with a switcher; all UI text goes through i18n from day one |
| Progressive Web App | Minor | 1 | 2-3 | 2.5 | Installable app with offline support (manifest, service worker) |
| GDPR compliance | Minor | 1 | 3-4 | 3.5 | Members can request, export and delete their data, with email confirmation |
| Additional browsers | Minor | 1 | 2-3 | 2.5 | Full support for 2 more browsers (e.g. Firefox, Safari), limits documented |
| Notification system | Minor | 1 | 3-4 | 3.5 | A notification for every create, update and delete action, shown live. Scope to agree first |
| Two-factor authentication (2FA) | Minor | 1 | 2-3 | 2.5 | A second login step with a code from an authenticator app (TOTP), and recovery codes for members who lose their phone |
| Content moderation AI | Minor | 1 | 3-5 | 4 | Chat messages, profile texts and content texts checked by AI before being saved; a flagged text is refused and its author warned. No image check |
| **Total** | | **7** | **18-25** | **21** | |

### 2.3 Stretch: only if there is time (not counted)

| Item | Type | Pts | p-days (range) | Who | Notes |
|---|---|---|---|---|---|
| Advanced 3D graphics: a 3D version of the room | Major | 2 | 15-25 (≈ 20) | Matthieu | Reuses the hotspot data of the 2D room. Start only once the core is demo-ready. See §3 for when it actually adds points. |
| Galaxy menu | not a module | - | not estimated | - | Animated menu where the category icons orbit like planets. The MVP lists the categories in the side menu (see [front.md](front.md)). |
| Treasure chest | not a module | - | not estimated | - | Members add their own categories. The MVP ships the 7 fixed categories (see [front.md](front.md)). |
| Visitors without an account | not a module | - | not estimated | - | They could view the public rooms, in read-only mode. Until then, an account is needed to view any room ([decision 0006](decisions/0006-accounts-and-room-access.md)). |

## 3. Bonus rules and how we use the buffer

What the subject says (p. 30):
- The bonus is considered **only if the 14 required points are validated**.
- Each module validated beyond the 14 points counts as bonus: **Major = 2, Minor = 1**.
- **5 bonus points at most** (e.g. 5 minors, or 2 majors + 1 minor).
- Each extra module must be fully functional, meet the module requirements, add real value to the project, and be **justified in the README**.

What it means for us (our reading of the rules):
- We plan 14 + 7 = **21 points**, and at most **19** can count (14 + 5).
- If every module passes, 5 buffer points count as bonus and **2 are spare**.
- If a module fails, the buffer first fills the 14 points, and the rest still counts as bonus. We can lose up to 2 points (one Major or two Minors) and still reach 14 + 5.
- The 3D stretch (2 pts) only adds points if fewer than 5 extra points are validated. It is a product choice more than a points choice.
- Each buffer module needs a README justification in product terms. Ours have one: protecting personal data (GDPR), protecting accounts (2FA), keeping the chat and the public texts clean (moderation), following activity (notifications), reaching more members (languages, browsers, mobile app).

## 4. Mandatory part

The mandatory part applies whatever modules are chosen.

| Mandatory item | p-days (range) | Used in totals |
|---|---|---|
| Docker Compose, single-command run, HTTPS (reverse proxy), CI | 3-4 | 3.5 |
| Database schema and migrations | 2 | 2 |
| Email + password auth with salted hashing, sessions | 2-3 | 2.5 |
| Form and input validation on both sides | 2 | 2 |
| Privacy Policy and Terms of Service (real content) | 1 | 1 |
| README with all required sections | 1-2 | 1.5 |
| **Total** | **11-14** | **12.5** |

Product work that is neither a module nor mandatory, but needed: **room page, hotspots and side menu ≈ 3.5 p-days** (a rough guess). The room artwork is not estimated.

The **forgotten password** is not a module or mandatory either (decided Dec 29). Group B builds it with the buffer modules, because it sends emails like GDPR. It is not estimated yet.

## 5. Total workload for 4 people

| Scenario | Points | p-days | Per person | Hours per person | Weeks at 6 h/day (+30%) | Weeks at 4 h/day (+30%) |
|---|---|---|---|---|---|---|
| Required part only: mandatory + 14 core points + room page | 14 | 62 | 15.5 | ≈ 93 | 4.0 | 6.0 |
| With the full bonus: + the 5 cheapest buffer modules | 14 + 5 | 75.5 | ≈ 18.9 | ≈ 113 | 4.9 | 7.4 |
| **Full plan, our target: + all 7 buffer modules** | **14 + 7** | **83** | **≈ 20.75** | **≈ 125** | **5.4** | **8.1** |
| Stretch: 3D room (Matthieu, on top of his share) | + 2 | + 20 | - | + 120 for Matthieu | about 4 more weeks for one person at 6 h/day | |

How the figures are built:
- Required part: 46 (core) + 12.5 (mandatory) + 3.5 (room page) = 62 p-days.
- The 5 cheapest buffer modules: multiple languages, PWA, 2FA, additional browsers (2.5 each) + GDPR or notifications (3.5) = 13.5 p-days.
- Full plan: 62 + 21 (all buffer modules) = 83 p-days.
- Weeks: p-days × 6 h ÷ (4 people × hours per day × 5 days), then +30%. Example: 83 p-days at 6 h/day = 4.15 weeks, 5.4 with the margin.

Not included: the room artwork, the forgotten password, the 2FA recovery codes, the galaxy menu, the treasure chest, the visitors without an account, and learning time beyond what each module estimate already contains.

## 6. Workload split for 4 people

### 6.1 How the groups are built

Each group owns one product area end to end: its database tables, API endpoints, WebSocket events and frontend pages. Groups talk to each other only through a few agreed contracts (§6.3), so they can work in parallel against stubs. Cut lines chosen to avoid overlap:
- **Accounts vs. profiles.** Identity owns the accounts: sign-up, log-in, forgotten password, OAuth and 2FA. Social owns the profile data, the profile page, friends, online status and chat. Standard user management and User interaction both include friends, so one group holds both modules (decided Dec 10). One exception, decided Dec 30: Platform builds the edit profile page, with its avatar upload.
- **Content vs. live updates.** Content owns the items users share. Social broadcasts the changes and turns them into notifications.
- **Legal pages → A.** Platform writes the Privacy Policy and Terms of Service pages. They moved from Social on Dec 30.

Buffer modules go to the group whose core work they extend, then move if a group gets too heavy:
- **Multiple languages → A.** The i18n setup must exist before anyone writes UI text, and A sets up the frontend. Group B, its natural home, already holds the room.
- **PWA → A.** The manifest and service worker are build configuration. It moved from Content to make room for moderation.
- **2FA → B.** It extends the login flow that Identity owns.
- **Notifications → C.** They are delivered live over the WebSocket hub that Social owns.
- **Additional browsers → C.** The module requires documenting browser limits, which fits the docs owner.
- **GDPR → D.** It is about user data and uploads. Every group exports and deletes its own tables (§6.3).
- **Content moderation AI → D.** Since Dec 11 it checks texts only: chat messages, profile texts and the texts of contents, not images. One AI text check serves all three. D owns the content forms, so it can demo the module even if the chat (C) is late.

### 6.2 The split

| Group | Owner | Theme | Core modules (p-days) | Buffer modules (p-days) | Mandatory items (p-days) | Total |
|---|---|---|---|---|---|---|
| **A. Platform and data** | Merve | Foundations everyone builds on | Frameworks front + back (8), ORM (1.5), edit profile page with the avatar upload (1.5, part of Standard user management) | Multiple languages (2.5), PWA (2.5) | Docker Compose + HTTPS + CI (3.5), database schema and migrations (2), Privacy Policy and Terms of Service (1), validation of its own forms (0.5) | **23** |
| **B. Identity, UI kit and room** | Benjamin | Accounts, the visual identity and the room | OAuth 2.0 (2), Custom design system (5), room page + hotspots + side menu (3.5, not a module) | 2FA (2.5) | Email + password auth (2.5), validation of its own forms (0.5) | **16** |
| **C. Social and docs** | Amandine | Profiles, and everything live between users | Real-time features (5), User interaction: chat, friends (7), Standard user management: profile page, friends, online status (3.5, the edit profile page is in A) | Notifications (3.5), Additional browsers (2.5) | README (1.5), validation of its own forms (0.5) | **23.5** |
| **D. Content** | Samira | What users share and how it is browsed | File upload (5), Image recognition (4), Advanced search (3.5) | GDPR (3.5), Content moderation AI (4) | Validation of its own forms (0.5) | **20.5** |
| | | | | | **Total** | **83** |

About **20.75 p-days (≈ 125 h) per person** on average, but the groups are not equal on purpose: from 16 (B) to 23.5 (C). Group B gets fewer p-days on paper for two reasons: the front will likely need more code than these estimates say, and Benjamin is also Project Manager and Product Owner (§6.4). The 2 p-days of form validation are split evenly (0.5 per group), since each group validates its own forms and endpoints. Group B is the most exposed: the room artwork is not counted. If it overflows, D can take the content pages (lists and detail views) that the room links to. The 3D stretch comes on top, for Matthieu, only once the core is demo-ready.

### 6.3 Contracts between groups

| Provider | Consumer | What is agreed |
|---|---|---|
| Platform (A) | everyone | Repo layout, Docker setup, migration workflow, shared types, API error format. First deliverable: nothing else can start without it. |
| Identity (B) | Social, Content | An authenticated-user guard and a user id on every request. Social and Content never touch the credentials tables. |
| Design system (B) | everyone with pages | A small component list (buttons, inputs, cards, modal...) published early, even if unfinished. |
| every group | Social (C) | One event for each create, update and delete (who, what, which item). Social broadcasts it live and turns it into notifications. |
| every group | GDPR owner (D) | For one user: export the data of its own tables, and delete it. The GDPR owner only orchestrates and sends the confirmation emails. |
| i18n owner (A) | everyone with pages | The translation setup, ready before UI text is written. Each group adds its own keys. |
| Content (D) | Room (B) | The list of content types and the routes of their pages. The room group owns the hotspot-to-type mapping, and the same data feeds the room and the categories of the side menu. |

### 6.4 Ownership of tables and demos

- Each group owns its tables and writes its own migrations. Platform reviews them for consistency. One exception, decided Dec 11: the `users` table has two owners, B for the account and login columns and C for the profile columns ([platform/database.md](platform/database.md)).
- Each module has one named owner who demos it at evaluation, and a second person from another group who has reviewed it and can explain it, because every member must be able to explain the whole project (subject p. 6).
- Roles: Benjamin is Project Manager and Product Owner (decided Dec 10). Still to decide by the team: the Technical Lead, suggested = Platform.

### 6.5 What this split does not remove

- **Integration.** Parallel work against stubs only works if the contracts above are written down in week 1. Plan a shared integration session for each module, not one at the end.
- **Everyone must contribute to the mandatory part** (subject p. 4). Every group validates its own forms, but Content holds nothing else. Give it a visible share as well, for example the HTTPS demo. Make sure each member has commits there.

## 7. Risks and caveats

- **Friends overlap.** User interaction and Standard user management both include friends. An evaluator may question it. The buffer exists partly for this. Both modules are now in group C, so the same group shows friends for both.
- **AI services vs. the stack.** Image recognition and content moderation both need a model. With NestJS, either call a hosted API (simplest, and one provider can do both), run a small Python container next to the backend, or use a Node-based model runtime (heavier to set up and explain). Decide before starting. A hosted API must be mentioned in the Privacy Policy. The moderation model must be real AI and handle our 3 languages: a list of forbidden words is not enough. It runs on every chat message, so it must answer fast.
- **NestJS at evaluation.** Decorators and dependency injection hide a lot of behaviour. Everyone must be able to explain their part, so budget review time and avoid generated code nobody can walk through.
- **Notification scope.** The wording says "all creation, update, and deletion actions". Agree the exact scope with the evaluators' reading in mind before building it.
- **Bonus conditions.** Bonus points only count once the 14 points are validated, and each extra module needs a README justification and real product value (§3).
- **Custom modules can be refused** with 0 points. None is in the plan.
- **2D art cost.** The proposal says 2D needs good artwork to avoid looking like a plain gallery. Budget time for the room picture (not in the estimates). We generate it in four styles and pick one (see [front.md](front.md) §3).
- **A fixed room is thin on its own.** With no placeable objects, the depth of the product comes from the contents: well-modelled types and attributes, the media integration, search and tags. Invest there.
- **Multi-user demo without a layout conflict story.** Show concurrency another way: unique constraints on sign-ups and friend requests, and two users adding contents or sending chat messages at the same time while a visitor sees live updates and notifications.
- **The stretch must not eat the plan.** The 3D room, the galaxy menu and the treasure chest only start once the core modules are demo-ready.

## 8. Data model

The data model lives in [database_schema.md](database_schema.md), in two versions: schema A for the required part (9 tables) and schema B for the required part plus the buffer modules and the forgotten password (15 tables, plus 2 new columns).
