# CodeTogether

![CodeTogether landing page](docs/screenshots/landing.png)

A private coding studio for pairs and small study groups. Two developers can open the same file, type at the same position, see each other’s selections, discuss a change, and return to an earlier checkpoint. The core workflow runs on a laptop with no cloud account.

## Run locally

Install Node.js **24.10 or newer in the 24.x series**, which includes npm. Extract the project and open a terminal inside the folder containing this README.

```sh
npm ci
npm run dev
```

Open **http://localhost:5173**. Vite serves the interface and proxies API and socket requests to the local Node server on port 4173. The server creates and migrates a local SQLite database on startup. Stop both processes with Ctrl+C. Starting them again reopens the same database.

For optional settings, copy `.env.example` to `.env` in the project root. The core workflow uses the defaults. On macOS or Linux, run `cp .env.example .env`. In Windows PowerShell, run `Copy-Item .env.example .env`.

## Try it with two people on one computer

1. Create an account, choose **New project**, select **JavaScript**, and open the project.
2. Click **Invite**, select **Editor** and copy the invitation. Open the link in a private browser window. Create a second account, then accept the invitation.
3. Open `main.js` in both windows. Type on the same line and send a room message. The status bar reports when the server has acknowledged the edit.
4. Open **Checkpoints**, name a checkpoint, change the file, and restore the checkpoint. The comparison highlights the changed lines. The recovery copy preserves the code that was open immediately before restoration.
5. Create a **Web studio** project and open **Web preview** to run its HTML, CSS and JavaScript in an isolated frame.

For prefilled local data, run `npm run db:seed`. It creates a demo project, task and chat note and prints a randomly generated local password. The seed command refuses production and remote database configurations.

![Two-user shared workspace](docs/screenshots/studio.png)

## Included features

| Area | Implemented |
| --- | --- |
| Accounts | Email signup, login, logout, persistent sessions, verification, password recovery, preferences and optional OAuth adapters |
| Dashboard | Private and shared projects, favorites, name search, sorting, activity and member counts |
| Editor | Monaco, syntax highlighting, multiple tabs, file and folder creation, nested rename/move/copy, project ZIP export, font size and word wrap |
| Collaboration | Socket.IO, Yjs synchronization, named cursors, selections, spectator access, expiring invites, per-room chat and reconnect recovery |
| Studio tools | File checkpoints and diff, task board, shared drawing board with SVG export, private snippets and personal focus timer |
| Practice | Three original challenges, public examples, server-held hidden cases and private submission history |
| Configurable integrations | Judge0 execution, OpenAI code assistance, Google/GitHub OAuth, Resend email and public GitHub file import |

External services require their own configuration and acceptance testing. Full roadmap coverage and remaining features are in [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Run verification

```sh
npm run lint
npm run build
npm test
npx playwright install chromium --only-shell
npm run test:e2e
```

The build includes TypeScript checking. Linux CI may need `npx playwright install --with-deps chromium --only-shell`. Browser tests use port 4383 and a temporary SQLite database. Integration tests use port 4283. Test users are created in temporary databases.

## Explore the source

| Path | Responsibility |
| --- | --- |
| apps/web/src/pages | Landing page, account flows, dashboard and studio |
| apps/web/src/components/Editor.tsx | Monaco, Yjs binding, pending edit queue and peer cursors |
| apps/server/src/sockets.ts | Session checks, room membership, document edits, presence and chat |
| apps/server/src/routes | Account, project, file, practice and integration APIs |
| apps/server/src/services | Collaborative documents and external providers |
| packages/database | SQLite/PostgreSQL access and relational migrations |
| packages/shared | Language map and starter projects |
| tests | API, synchronization, provider contract and browser tests |

Read the [learning guide](LEARNING_GUIDE.md), [architecture](ARCHITECTURE.md), [database model](DATABASE.md), [API reference](API.md), [security notes](SECURITY.md), [deployment guide](DEPLOYMENT.md) and [contributing guide](CONTRIBUTING.md). Code is distributed under the [MIT license](LICENSE).
