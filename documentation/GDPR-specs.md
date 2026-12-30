**English** · [Français](GDPR-specs.fr.md)

# What is this doc

Specs for the GDPR module: what happens to a member's data when they ask for it or delete their account. The stories are ACCOUNT-6 to ACCOUNT-10 of the [user story map](user-story-map-building.md). For now, this doc only covers the chat messages of a deleted account.

# Chat messages of a deleted account

**Status: undecided.** The team decides at the [meeting of 2027-01-XX](https://github.com/Komorebi-32/Transcendance/wiki/Meeting-2027%E2%80%9001%E2%80%90XX).

## The two options

| | Delete | Keep under "Deleted user" |
|---|---|---|
| **For the member who leaves** | Nothing stays | Their texts stay |
| **For the friend** | Loses that side of the chat | Keeps the whole chat |
| **Work** | Simple: the rows are deleted with the user | More: `sender_id` and `recipient_id` must accept an empty value, and the chat must handle a friend who no longer exists |

## Proposal: delete

Most big chat apps keep the messages, so deletion is less common. It is still the proposal, for two reasons:

- It is simpler to build and to explain at evaluation.
- It matches ACCOUNT-10: "nothing about me stays on the site".

The cost is that the friend loses messages. The confirmation email should therefore warn the member before they open the link.

If the team prefers to keep the messages, ACCOUNT-10 must change, because its promise would no longer be true.
