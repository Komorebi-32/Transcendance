**English** · [Français](0006-accounts-and-room-access.fr.md)

# 0006 — Accounts and access to rooms

- Status: Accepted
- Date: 2026-12-29
- Owner: Group B, Identity, UI kit and room (Benjamin)

## Context

Listing everything a user can do, for the User Story Map ([issue 101](https://github.com/Komorebi-32/Transcendance/issues/101)), raised four questions about accounts. One was already open in the database schema: can people without an account view a public room?

## Decision

- **Viewing a room needs an account**, even a public room. "Public" means every member. Visitors without an account come later, if there is time.
- **A member who forgot their password can choose a new one**, through a link sent by email.
- **2FA comes with recovery codes**, for members who lose their phone.
- **A 42 account cannot be linked to an existing email account.**

## Why

- **Account needed:** one rule for every room, content and file. Access for visitors would add a second kind of user to design and test.
- **Forgotten password:** the subject does not require it, but without it a forgotten password means a lost room.
- **Recovery codes:** without them, a lost phone locks the member out of their account.
- **No linking:** the subject only asks for a login with OAuth 2.0. Linking would add screens and security checks for no extra point.

## Consequences

- Every route that sends a room, its contents or its files needs a logged-in member. The pages open to everyone are Welcome, with its log-in screens, the Privacy Policy and the Terms of Service.
- The first 42 login creates an account. If the email already has one, the login is refused, with a message asking to log in with the password.
- Two tables are added to schema B: `password_resets` and `recovery_codes` ([database_schema.md](../database_schema.md) §4). Group B owns them.
- The site must be able to send emails for the forgotten password, as for GDPR. Groups B and D share this need.
- The forgotten password and the recovery codes are not in the workload estimates yet ([modules_and_workload.md](../modules_and_workload.md) §5).
