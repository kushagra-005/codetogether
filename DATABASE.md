# Database

Migration SQL lives in packages/database. Running the server or `npm run db:migrate` applies the idempotent schema and records its version. Local SQLite enables foreign keys and WAL mode. Use a dedicated server-side PostgreSQL database or a restricted schema for hosted operation.

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : authenticates
  USERS ||--o{ MEMBERS : joins
  PROJECTS ||--o{ MEMBERS : permits
  PROJECTS ||--o{ FILES : contains
  FILES ||--o{ EDITS : merges
  FILES ||--o{ VERSIONS : preserves
  PROJECTS ||--o{ ROOMS : groups
  ROOMS ||--o{ INVITES : admits
  ROOMS ||--o{ MESSAGES : stores
  PROJECTS ||--o{ TASKS : tracks
  PROJECTS ||--o{ BOARD_SHAPES : displays
  USERS ||--o{ SNIPPETS : saves
  USERS ||--o{ SUBMISSIONS : attempts
```

| Tables | Data and constraints |
| --- | --- |
| users, sessions | Unique normalized email, scrypt hash, preferences and expiring hashed session tokens |
| verified_emails, account_tokens, oauth_states, external_identities | Verification status, single-use reset/verification tokens, OAuth state and provider identity mapping |
| projects, members | Project metadata plus a composite membership key, role and per-user favorite flag |
| rooms, invites, messages | Named rooms, hashed role-scoped invitation tokens and timestamped chat messages |
| files, edits, versions | Unique paths per project, base document state, update log and named text checkpoints |
| activity, runs | Project activity feed and per-user stored provider results |
| tasks, snippets, board_shapes, submissions | Project tasks and strokes, private snippets and challenge verdicts |

Time values are Unix milliseconds. Roles are owner, editor and viewer. The initial owner and main room are created atomically. Folder paths are relative virtual paths. Source files are stored in the database. Challenge definitions and hidden cases are versioned in server code.

Back up the database before deployment and migration. For local SQLite, stop the server before copying the data directory. In PostgreSQL, use a database backup/restore procedure and test a restore before relying on it.
