# Running a production build

For a local production-bundle preview, run `npm ci`, `npm run build`, then `npm start`. Open http://localhost:4173. Set APP_ORIGIN to that address when testing OAuth or email links with this setup. The development server uses port 5173 instead.

## One persistent Node host

Use a persistent Node 24 service with WebSocket support. Build with `npm ci && npm run build`. Start with `npm start`. Configure HOST=0.0.0.0, NODE_ENV=production and APP_ORIGIN as the public HTTPS origin. The host supplies PORT. The same process serves the built frontend and the API. Keep one replica until distributed socket coordination is implemented. The health endpoint is /api/v1/health.

Use a persistent volume for SQLite or set DATABASE_URL to a server-side PostgreSQL connection supplied by your database operator, such as a dedicated Supabase database connection. Configure TLS with trusted certificates as required by that provider. Do not expose these application tables through a public data API. Apply least-privilege database grants. Never put DATABASE_URL in a Vite environment variable.

## Optional services

| Variable | Setup |
| --- | --- |
| JUDGE0_URL, JUDGE0_TOKEN | Point to an isolated Judge0 CE-compatible installation, with an optional X-Auth-Token. Check the language IDs in packages/shared/templates.ts against the installation and test its CPU, time, memory, network and output limits. |
| OPENAI_API_KEY, OPENAI_MODEL | Set a server-side API key and a chat-completions-compatible model accessible to that account. Provider charges depend on the account. |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | Register the callback at APP_ORIGIN/api/v1/auth/oauth/google/callback. |
| GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET | Register the callback at APP_ORIGIN/api/v1/auth/oauth/github/callback. Public repo import uses the public API independently. |
| RESEND_API_KEY, MAIL_FROM | Use a verified sender and test verification and reset delivery. Set REQUIRE_VERIFIED_EMAIL=true to require verification for password login. |
| SQLITE_PATH, DATABASE_URL | SQLite defaults to data/codetogether.db. DATABASE_URL selects PostgreSQL. |
| DEV_MAIL_DIR | Optional local-only directory for development email links. Defaults to data. |

## Docker Compose

Create a local .env file with DB_PASSWORD set to a randomly generated URL-safe database password. Run `docker compose up --build` and open http://localhost:4173. Compose binds to loopback and stores PostgreSQL data in a named volume. This configuration is for a local deployment trial. Docker and hosted deployment were not exercised in this session.

## Split frontend hosting

The tested topology uses one origin. Hosting the frontend separately on Vercel requires routing /api and /socket.io to a persistent Node host with compatible cookie, origin and WebSocket handling. The project does not currently ship a verified split-host configuration. Optional Redis, object storage and TURN are future infrastructure work.

Before sharing a hosted instance, verify account email delivery, private invite acceptance, concurrent editing, reconnect, backups and restores, and any paid provider calls you enable.
