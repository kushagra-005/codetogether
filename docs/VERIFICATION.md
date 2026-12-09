# Verification record

| Command or workflow | Observed result |
| --- | --- |
| npm run lint | Passed |
| npm run build | TypeScript check and Vite production bundle passed |
| npm test | 12 passing tests, zero failures or skips |
| npm run test:e2e | All three Chromium scenarios passed against the built frontend and real server |
| CT_TEST_DEV=1 npm run test:e2e | The same three scenarios passed through the Vite development proxy |
| npm run db:migrate and npm run db:seed | Fresh temporary SQLite database initialized, demo project created, repeat seed recognized the existing demo account |

The two-user scenario uses independent browser contexts. Both edit the same document, exchange a room message, disconnect one browser, type while offline, reconnect and compare the result. Restoring a checkpoint updates the second browser. The API tests cover private projects, unauthorized access, viewer writes, persisted chat, concurrent edits, cursor delivery, recovery copies, nested moves, single-use account links and restart persistence.

The Judge0 test uses an explicit local contract fixture. It checks the outbound request and decoding of a provider response. No live external code execution, OpenAI completion, OAuth exchange, production email delivery or hosted deployment was performed. SQLite and Chromium on Linux were exercised. PostgreSQL, Docker, Safari, Firefox and native macOS/Windows remain unverified.

The ZIP includes source, package lock, configuration examples, tests, documentation, screenshots and the built web assets. Runtime data, local mailbox contents, credentials and installed dependencies are excluded.
