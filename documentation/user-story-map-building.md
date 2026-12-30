**English** · [Français](user-story-map-building.fr.md)

# What is this doc

Instructions for an AI to generate the User Story Map of this project in FigJam, the whiteboard tool of Figma. The team can also read it as the list of everything a user can do on the site.

- §1 to §3 are the content of the map.
- §4 says how to draw it.

This doc is the source and the two boards, English and French, are copies of it (§4.2). To change a story, change it here first, then on the boards.

Sources: [modules_and_workload.md](modules_and_workload.md), [front.md](front.md), [database_schema.md](database_schema.md), `en.subject.transcenDANCE.pdf`. Last update: Dec 30 2026.

# 1. Personas and releases

**Personas**

- **Member**: a person with an account. Every story is about a member, unless it says otherwise.
- **New member**: a person who is creating their account.
- **Visitor**: a person without an account. Only in release 4.

What members can and cannot do with their account is settled in [decision 0006](decisions/0006-accounts-and-room-access.md).

**Releases** (proposal, to validate with the whole team at the next meeting)

| Release | Name | What it holds |
|---|---|---|
| 1 | v1: the four pages | Welcome, Create and edit profile, Showcase room (own room only), Add a content |
| 2 | Core | The rest of the mandatory part and of the 14 core points |
| 3 | Buffer | The 7 buffer modules, and the forgotten password |
| 4 | If there is time | Extras that no module needs |

The forgotten password is in release 3 because it needs to send emails, like the GDPR module.

**Not on the map**: technical work that is not a user action, such as Docker, the ORM, the design system or the support of more browsers.

# 2. Activities and steps

The top two rows of the map, in the order a member meets them. The numbered items are the activities. The items under them are their steps, and each step is one column of the map.

1. **Join and log in** (`JOIN`)
    - Sign up
    - Log in
    - Recover access
    - Log out
2. **Manage my profile** (`PROF`)
    - Edit my info
    - Manage my avatar ✅
    - See my profile
3. **Explore my room** (`ROOM`)
    - Enter my room
    - Move around
    - Browse a category
4. **Manage my contents** (`CONT`)
    - Add a content
    - Attach a file ✅
    - Tag a content
    - Open a content
    - Edit or delete a content
5. **Search** (`FIND`)
    - Search everything
    - Filter and sort
    - Browse the results
6. **Visit a room** (`VISIT`)
    - Open a room
    - Look around
    - See live updates
7. **Manage my friends** (`FRIEND`)
    - View a member's profile
    - Request a friend
    - Answer a request
    - Follow my friends
8. **Chat with a friend** (`CHAT`)
    - Exchange messages
    - Read the history
9. **Follow my notifications** (`NOTIF`)
    - Get notified
    - Review notifications
10. **Manage my account** (`ACCOUNT`)
    - Change my password
    - Set my room's visibility
    - Manage 2FA
    - Manage my data
    - Delete my account
11. **Use the site my way** (`SITE`)
    - Choose a language ✅
    - Install the app ✅
    - Read the legal pages

# 3. User stories by release

- **ID**: the code of the activity and a number. An ID never changes, even if the story moves to another release. The ID of a deleted story is not used again.
- **Step**: the column of the map, written exactly as in §2, without its ✅.
- **Group**: the group that implements the story: A (Merve), B (Benjamin), C (Amandine) or D (Samira), as split in [modules_and_workload.md](modules_and_workload.md) §6.2. The 3D room is a stretch for Matthieu, who has no group. On the boards, the color of the sticky shows it (§4.2).
- **Done when**: what must work. It stays in this doc and is not copied to the board.
- **✅ and a number**: the story is done. The number links to the pull request that completed it (§4.2).

## Release 1: v1, the four pages

Each story applies to a member, unless stated otherwise.

| ID | Step | Group | Story | Done when |
|---|---|---|---|---|
| JOIN-1 | Sign up | B | As a new member, I want to sign up with my email and a password, so that I get my own room. | The form shows its errors next to each field. An email already used is refused. The room is created with the account. |
| JOIN-2 | Log in | B | I want to log in with my email and password, so that I find my room again. | Wrong credentials show one message that does not say which field is wrong. |
| JOIN-3 | Log out | B | I want to log out, so that nobody else uses my account on this device. | The session is deleted and the Welcome page opens. |
| PROF-1 ✅ [#110](https://github.com/Komorebi-32/Transcendance/pull/110) | Edit my info | A | I want to fill in and edit my profile, so that others know who I am. | The same page creates and edits the profile. |
| PROF-2 ✅ [#110](https://github.com/Komorebi-32/Transcendance/pull/110) | Manage my avatar | A | I want to upload or replace my avatar, so that others recognise me. | The type and size of the file are checked, and a preview is shown. |
| PROF-3 ✅ [#110](https://github.com/Komorebi-32/Transcendance/pull/110) | Manage my avatar | A | I want to remove my avatar, so that my picture is no longer shown. | The default avatar replaces it. |
| ROOM-1 | Enter my room | B | I want to arrive in my room after logging in, so that I feel at home. | The room picture fills the page, with the site title and the menus on top. |
| ROOM-3 | Move around | B | I want a side menu, so that I can reach every page without the picture. | It is folded on the room page and works on a phone. |
| CONT-1 | Add a content | D | I want to add a content to one of the 7 categories, so that I share what I love. | The form shows the shared fields, then the fields of the category. Only the title is required. The form opens from the "Add content" button of the menu, and from nowhere in the room. |
| CONT-2 ✅ [#99](https://github.com/Komorebi-32/Transcendance/pull/99) | Attach a file | D | I want to attach a file to a content, so that others can see it. | A wrong type or a file too large is refused. The upload progress and a preview are shown. |
| CONT-3 ✅ [#99](https://github.com/Komorebi-32/Transcendance/pull/99) | Attach a file | D | I want to remove an attached file, so that I can correct a mistake. | The file is also deleted from the server. |

## Release 2: core

Each story applies to a member, unless stated otherwise.

| ID | Step | Group | Story | Done when |
|---|---|---|---|---|
| JOIN-4 | Log in | B | I want to log in with my 42 account, so that I don't need another password. | The first login creates the account and its room. Refusing access at 42 shows a clear message. An email that already has an account is not linked: a message asks to log in with the password. |
| PROF-4 | See my profile | C | I want to see my profile page, so that I know what others see. | An Edit button leads to the edit page. |
| ROOM-4 | Browse a category | B | I want to click an object in my room, so that I see the contents of its category. | Each of the 7 categories opens from its object and from the side menu. |
| CONT-4 | Tag a content | D | I want to add my own tags to a content, so that it is easier to find. | Tags can be added and removed. |
| CONT-5 | Tag a content | D | I want tags suggested by AI for my photos and paintings, so that I tag them faster. | The member keeps or removes each suggested tag. |
| CONT-6 | Edit or delete a content | D | I want to edit a content, so that it stays correct. | The add form opens, already filled in. |
| CONT-7 | Edit or delete a content | D | I want to delete a content, so that my room only shows what I like. | A confirmation is asked first. The attached file is deleted too. |
| CONT-10 | Open a content | D | I want to open a content, so that I see all its details. | The page shows the shared fields, the fields of the category, the file and the tags. |
| FIND-1 | Search everything | D | I want one search bar for rooms, members and contents, so that I find anything from one place. | The results only show what the member is allowed to see. |
| FIND-2 | Filter and sort | D | I want to choose between rooms, members and contents, so that I only see what I look for. | An "Advanced search" button next to the bar opens the filters. |
| FIND-3 | Filter and sort | D | I want to filter contents by category and tag, so that I narrow the results. | These filters only appear when contents are searched. |
| FIND-4 | Filter and sort | D | I want to sort the results, so that the best ones come first. | Everything sorts by name. Contents also sort by date added, year and rating. |
| FIND-5 | Browse the results | D | I want results split into pages, so that a long list stays readable. | The results have their own page. The filters are kept from one page to the next. |
| VISIT-1 | Open a room | B | I want to open a public room or a friend's room, so that I discover what they love. | The owner's name is shown. A "friends only" room opens for accepted friends only. |
| VISIT-3 | Look around | B | I want to browse the contents of the room I visit, so that I get to know its owner. | The room is read-only: nothing can be added, edited or deleted. |
| VISIT-4 | See live updates | C | I want to see who else is in the room, so that I don't feel alone. | The list updates when someone enters or leaves. |
| VISIT-5 | See live updates | C | I want new contents to appear while I visit, so that I always see the latest. | They appear without reloading the page. |
| FRIEND-1 | View a member's profile | C | I want to view someone's profile, so that I decide to visit or befriend them. | It shows the avatar, the name, the online status and a link to the room. The link is hidden when the room is closed to the member. |
| FRIEND-2 | Request a friend | C | I want to send a friend request, so that we can share our rooms. | Two members cannot have two requests at the same time. |
| FRIEND-3 | Request a friend | C | I want to cancel a request I sent, so that I can change my mind. | Only a pending request can be cancelled. |
| FRIEND-4 | Answer a request | C | I want to accept or decline a request, so that I choose who sees my friends-only room. | Requests received and sent are listed separately. |
| FRIEND-5 | Follow my friends | C | I want to see my friends and who is online, so that I know who I can talk to. | The online status updates live. |
| FRIEND-6 | Follow my friends | C | I want to remove a friend, so that they no longer see my friends-only room. | Both members lose the friendship at once. |
| CHAT-1 | Exchange messages | C | I want to send messages to a friend and receive theirs live, so that we can talk. | Messages arrive without reloading the page. |
| CHAT-2 | Read the history | C | I want to read our past messages, so that I can pick up the conversation. | The messages are still there after logging out and in again. |
| ACCOUNT-1 | Change my password | B | I want to change my password, so that my account stays safe. | The current password is asked first. |
| ACCOUNT-2 | Set my room's visibility | B | I want to make my room public, friends only or private, so that I choose who enters. | The change applies at once to the room, its contents and its files. |
| SITE-1 | Read the legal pages | A | I want to read the Privacy Policy, so that I know how my data is used. | It is linked from the footer of every page, and opens without an account. |
| SITE-2 | Read the legal pages | A | I want to read the Terms of Service, so that I know the rules. | It is linked from the footer of every page, and opens without an account. |

## Release 3: buffer

Each story applies to a member, unless stated otherwise.

| ID | Step | Group | Story | Done when |
|---|---|---|---|---|
| JOIN-5 | Log in | B | As a member with 2FA, I want to enter a code from my authenticator app, so that my password alone is not enough. | Nothing else is accessible until the code is accepted. |
| JOIN-6 | Recover access | B | I want to choose a new password when I forgot mine, so that I don't lose my room. | A link is sent by email. It works once and expires. The page never says whether an email has an account. |
| JOIN-7 | Recover access | B | As a member who lost their phone, I want to log in with a recovery code, so that I am not locked out. | Each code works once. |
| PROF-5 | Edit my info | D | I want to know why a profile text is refused, so that I can correct it. | The reason given by the moderation AI is shown and the text stays in the form. |
| CONT-8 | Add a content | D | I want to know why the text of a content is refused, so that I can correct it. | The reason given by the moderation AI is shown and the form stays filled in. |
| CHAT-3 | Exchange messages | D | I want to know why a message is refused, so that I can rephrase it. | The message is not sent and the reason given by the moderation AI is shown. |
| NOTIF-1 | Get notified | C | I want live notifications, so that I don't miss what concerns me. | They appear without reloading the page. The team still has to agree on which actions notify whom. |
| NOTIF-2 | Review notifications | C | I want to open the list of my notifications, so that I can catch up. | It opens from the bell icon. Each one links to what it is about. |
| NOTIF-3 | Review notifications | C | I want to mark notifications as read, so that I only see what is new. | The number of unread notifications updates. |
| ACCOUNT-3 | Manage 2FA | B | I want to turn on 2FA, so that my account is better protected. | The member scans a QR code, then enters a first code. 2FA is on only once that code is accepted. |
| ACCOUNT-4 | Manage 2FA | B | I want recovery codes when I turn on 2FA, so that I can log in without my phone. | The codes are shown once, with a reminder to save them. |
| ACCOUNT-5 | Manage 2FA | B | I want to turn off 2FA, so that I can change my phone or stop using it. | A valid code is asked first. |
| ACCOUNT-6 | Manage my data | D | GDPR: I want to request a copy of my data, so that I know what the site keeps. | A popup says that an email was sent. The export starts only after the link in the email is opened. |
| ACCOUNT-7 | Manage my data | D | GDPR: I want to download my data, so that I can keep it. | The page opened from the email gives the file, in a readable format. |
| ACCOUNT-8 | Delete my account | D | I want to delete my account, so that I can leave the site for good. | A popup says that an email was sent. Once the link in the email is opened, the account is closed, the member is logged out and the deletion of their data starts (ACCOUNT-10). |
| ACCOUNT-9 | Delete my account | D | As a former member, I want an email when my data is deleted, so that I am sure it is done. | The email is sent once the deletion is finished. |
| ACCOUNT-10 | Manage my data | D | GDPR: I want all my data deleted with my account, so that nothing about me stays on the site. | The profile, the room, the contents, the files, the friendships and the notifications are deleted. The team still has to decide whether the chat messages are deleted or anonymised. |
| SITE-3 ✅ [#27](https://github.com/Komorebi-32/Transcendance/pull/27) | Choose a language | A | I want the site in English, French or Spanish, so that I read it comfortably. | The switcher is in the footer and the choice is remembered. |
| SITE-4 ✅ [#86](https://github.com/Komorebi-32/Transcendance/pull/86) | Install the app | A | I want to install the site as an app, so that I open it like any other app. | It installs from Chrome and opens in its own window. |
| SITE-5 ✅ [#88](https://github.com/Komorebi-32/Transcendance/pull/88) | Install the app | A | I want the installed app to open offline, so that I understand what is happening. | It says "No connection" and offers to try again. |

## Release 4: if there is time

Each story applies to a member, unless stated otherwise.

| ID | Step | Group | Story | Done when |
|---|---|---|---|---|
| ROOM-6 | Enter my room | Matthieu | I want to explore my room in 3D, so that it feels more real. | The same objects open the same pages as in 2D. |
| ROOM-7 | Move around | B | Mobile version: I want a menu where the categories orbit like planets, so that browsing is more fun. | Each planet is a real link. The movement stops for members who prefer reduced motion. |
| CONT-9 | Add a content | D | I want to create my own category in the treasure chest, so that I share other passions. | The category has a name and uses the shared fields. |
| VISIT-6 | Open a room | B | As a visitor, I want to view a public room without an account, so that I can discover the site before joining. | Only public rooms open, in read-only mode. |

# 4. How to draw the map

## 4.1 Before drawing

1. Use the 42AI team in Figma to draw the boards.
2. Load the skills `figma-create-new-file`, `figma-use` and `figma-use-figjam`, with its references on sections, stickies, shapes, text, colors and positions.
3. If a board already exists in a language, read it with `get_figjam` and update it instead of creating another one in that language. Update the ✅ from this doc (§4.2). Never delete a sticky that is not in this doc: it may come from a teammate. List it in your report.
4. Otherwise, create a **FigJam** file named `Showcase Room - User Story Map` for the English board, or `Showcase Room - User Story Map (FR)` for the French one.

## 4.2 What each element becomes

There are **two boards**: one [in English](https://www.figma.com/board/cuVwovaLS4oiSva7a0YfSb) and one [in French](https://www.figma.com/board/5db5qSzm4sVxK9Y0tLMRP7). The French board is the translation of the English one: if they differ, the English board prevails, and the French one is corrected.

| Element | FigJam node | Color | Text |
|---|---|---|---|
| Title | Text, at the top left | Default | `Showcase Room - User Story Map` |
| Legend | Text and one sample of each element, to the right of the title | Same as the element | The name of the element |
| Activity (§2) | Rectangle with text, as wide as all its steps | Blue | The name of the activity, without its code |
| Step (§2) | Rectangle with text, 240 px wide | Light blue | The name of the step |
| Release (§3) | Section, as wide as the whole map | 1: light green, 2: light yellow, 3: light orange, 4: light gray | `Release 1 - v1: the four pages`, and so on |
| Story of group A | Square sticky | Violet `#D3BDFF` | The ID on the first line, then the story |
| Story of group B | Square sticky | Blue `#A8DAFF` | The ID on the first line, then the story |
| Story of group C | Square sticky | Green `#B3EFBD` | The ID on the first line, then the story |
| Story of group D | Square sticky | Yellow `#FFE299` | The ID on the first line, then the story |
| Story of the 3D room (ROOM-6, no group) | Square sticky | Gray `#E6E6E6` | The ID on the first line, then the story |

- Copy the texts word for word: from the English version of this doc for the English board, from the [French version](user-story-map-building.fr.md) for the French board. Do not shorten, reword, add or merge stories.
- The table gives the texts of the English board. Both boards have the same elements, IDs, colors, layout and ✅.
- The color of a sticky shows the group of its story (the Group column of §3). The colors are close to those of the `group:` labels on GitHub.
- **Completed**: on the boards, a ✅ goes in front of the text, with the number of the pull request for a story: for example `✅ PROF-1 #110` or `✅ Manage my avatar`. Add a sample of it to the legend, on a white sticky, because it can go with any group.
    - A story gets its ✅ when everything in its "Done when" works on `main`.
    - A step gets its ✅ when all its stories have one. The stories of release 4 do not count, because they are optional.
    - The ✅ are set in this doc first, next to the ID in §3 and next to the step in §2, in both languages. They are then copied to the two boards. In this doc and on the boards, the number of a story is a link to its pull request.
- Take the colors from the FigJam palettes of the skill. Hide the author on the stickies.
- No arrows: the position gives the meaning.

## 4.3 Layout

```text
Title                            Legend
[ Activity 1                 ]  [ Activity 2        ]  ...
[ Step ] [ Step ] [ Step ]      [ Step ] [ Step ]      ...
+- Release 1 -------------------------------------------+
| story    story                 story                  |
| story                          story                  |
+- Release 2 -------------------------------------------+
|          story    story                 story         |
+-------------------------------------------------------+
```

- **Columns**: one per step, in the order of §2, from left to right. 240 px wide, 24 px between two steps, 72 px between two activities.
- **Rows**: the activities, the steps, then releases 1 to 4 from top to bottom.
- **Stories**: each one goes in the column of its step and in the section of its release. Several stories in the same place are stacked from top to bottom, in the order of their ID, 24 px apart.
- **Empty places** stay empty: most steps have no story in some releases.
- **Height of a release**: the tallest stack it holds, plus 64 px above and below. Stickies grow with their text: create them all, read their real height, then place them.
- Inside a section, positions start from the corner of the section. Add the sticky to the section first, then set its position, so that it stays aligned with its step.

Draw in this order: activities and steps, then one release at a time, then the title and the legend.

## 4.4 Check the boards

Read each board again with `get_figjam`, and look at a screenshot of each release. A board is ready when:

- [ ] It has 11 activities, 37 steps and 64 stories: 11 in release 1, 29 in release 2, 20 in release 3 and 4 in release 4.
- [ ] Every ID of §3 is there exactly once.
- [ ] Every sticky is under its step and inside its release, and has the color of its group.
- [ ] Every step with a ✅ has a ✅ on all its stories of releases 1 to 3, and every step whose stories of these releases are all completed has its ✅.
- [ ] The French board has the same stories and the same ✅ as the English one.
- [ ] No sticky overlaps another one or goes out of its section, and all texts are readable.

Then give the links to the boards, and report anything that is missing or different from this doc.
