# Architecture

The React client loads the landing page first. The authenticated dashboard and studio have separate bundles. Monaco loads when a file opens. The Express process serves REST routes, Socket.IO and the built frontend. One persistent server owns live room membership.

```mermaid
flowchart TD
  Browser["React and Monaco"] -->|HTTP JSON| API["Express routes"]
  Browser <-->|Yjs updates and presence| Socket["Socket.IO"]
  API --> DB["SQLite or PostgreSQL"]
  Socket --> DB
  API --> Judge["Isolated Judge0 service"]
  API --> AI["OpenAI"]
  API --> GitHub["GitHub API"]
```

## Edit lifecycle

1. The browser opens a room with a session cookie. The server loads the member’s role from the database and checks the requested file belongs to the project.
2. Monaco binds its model to a Y.Text object. A local change produces a Yjs binary update with stable identifiers. Independent clients can apply updates in different arrival orders and converge.
3. The browser saves the pending update locally, then sends it with an operation ID. The server validates it, persists the update in a transaction, broadcasts to peers, and acknowledges it. The browser removes acknowledged operations from local storage.
4. Reconnection merges the latest server state with pending operations. The client resends the pending queue. The server periodically compacts the patch log into a full Yjs state.
5. Cursor events use positions relative to the collaborative text. Cursor names and colors come from server-maintained presence. Opening another file drops the prior cursor decoration.

## Recovering a file

Manual checkpoints store readable text, author and timestamp. Restoration saves a recovery checkpoint and applies a Yjs transaction to the existing document so connected clients receive the same change. Checkpoints cover individual files. A checkpoint is distinct from the compact CRDT state used for reconnection.

## Setup decisions

SQLite is the default so a student can run both sides on one laptop. The PostgreSQL adapter uses the same parameterized queries, translates placeholders and gives each transaction a checked-out connection. PostgreSQL production operation and multi-instance coordination need additional integration testing. Socket.IO uses the in-process adapter. A multi-server deployment would also need coordinated presence, broadcast, limits and compaction.

The application serves the frontend and backend from a single origin in production. This keeps cookie and WebSocket settings consistent. The web preview uses an opaque sandboxed frame. AI and code execution requests are explicit user actions handled by server-side adapters.

## User flow

```mermaid
flowchart TD
  Start["Sign in"] --> Choose{"Create or join?"}
  Choose -->|Create| Template["Choose template"]
  Template --> Owner["Open private project"]
  Owner --> Invite["Create invitation"]
  Choose -->|Join| Accept["Accept invitation"]
  Invite --> Accept
  Accept --> Role{"Membership role"}
  Role -->|Editor| Edit["Edit and chat"]
  Role -->|Viewer| Watch["Read and chat"]
```
