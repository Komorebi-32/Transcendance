**English** · [Français](0005-Socket-IO.fr.md)

# 0005 — Socket.IO for real-time communication

- Status: Accepted
- Date: 2026-12-03
- Owner: Group C, Social and Docs (Amandine)

## Context

The application needs real-time communication between the backend and connected browsers.
This is required for live updates, notifications, user presence and other social features.

## Decision

We will use `Socket.IO` to handle real-time communication.

The WebSocket layer will be managed by Group C (Social).
Other groups will announce their changes through the internal event system (AppEventsService). Group C will listen to these events and broadcast the appropriate updates to connected clients through Socket.IO.

## Why

`Socket.IO` provides features that make real-time communication easier to manage:

- **`Rooms`** - allow users to be grouped together, for example by chat room, project or shared space. Events can then be sent only to users connected to a specific room.

- **`Targeted broadcasting`** - allows the server to send updates to a specific user, room or group of connected users instead of broadcasting everything to everyone.

- **`Automatic reconnection`** - helps clients reconnect when their connection is temporarily interrupted.

- **`Event-based communication`** - provides a clear way to exchange named events between the server and clients.

These features fit the project's needs for social interactions, notifications, presence and room-based communication.

## Consequences

Group C is responsible for managing `Socket.IO` connections, rooms and real-time event broadcasting.

WebSocket events and their payloads will be defined in `packages/shared/src/ws-events.ts.`

Other groups must use AppEventsService to announce relevant changes to the internal event system instead of communicating directly with `Socket.IO`.

Group C will listen to internal events and decide which connected users should receive each update.

Room visibility and access permissions _(public, friends or private)_ must be checked by the server before sending updates.

WebSocket events and internal events remain separate contracts: internal events contain server-side information, while WebSocket events contain only data intended for clients.
