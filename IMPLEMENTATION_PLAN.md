# Implementation plan
1. Establish a typed React/Vite and Express monorepo. Write the schema and migrations, account/session flows, project dashboard and interactive landing page. Verify an account survives restart.
2. Add a role-checked project tree, starter files, a Monaco workspace, an isolated web preview and a Judge0 adapter. Validate file operations and failure behavior before connecting clients.
3. Bind Monaco edits to Y.Text. Persist edits before broadcasting them. Authorize chat, cursor presence and sync on every socket event. Test two independent sessions, invitations, reconnect and spectator restrictions.
4. Add recoverable checkpoints, comparison, opt-in AI assistance and read-only GitHub import. Verify integration boundaries without credentials.
5. Extend learning, focus and planning where the core is working. Keep unfinished features explicit.
6. Exercise critical paths in browsers, run lint, type checks, tests and the production build. Package source, screenshots, setup instructions and an itemized status report. Do not deploy or push.
