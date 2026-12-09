# Security and operating limits

- Passwords use salted scrypt hashes. The server stores digests of session, invitation and recovery tokens. Password reset revokes existing sessions. Production session cookies require HTTPS.
- Protected HTTP routes and socket mutations check the authenticated user and project membership. Editors can change shared files. Spectators can read and chat. Only owners create invitation links.
- Modifying API requests require same-origin JSON. Helmet configures browser headers. Database calls use bound parameters. API and integration endpoints apply rate limits.
- The code runner sends source to a separately operated Judge0 service. CPU, wall-time, memory, file-size and network options are included in requests. The operator must configure and test isolation and provider-enforced limits on that service before accepting untrusted public submissions.
- Web preview grants scripts within an opaque sandboxed frame and uses a restrictive content policy. It supports root index.html, style.css and main.js. Hosted deployment should evaluate a dedicated preview origin for additional isolation.
- CodeMate receives only the user’s question and explicitly selected files. Size limits and common secret-pattern checks reduce accidental disclosure. Review each selection because pattern checks cannot recognize every credential.
- The development mailbox contains usable one-time links. Keep it private. Production requires a configured mail provider. OAuth secrets, database credentials and provider tokens belong in server environment variables.
- Local drafts may contain private code. Avoid sharing a browser profile between people. Remove local browser data after completing and synchronizing work on a shared machine.
- A single process currently holds presence and request counters. Before public release, validate provider limits, access revocation timing, monitoring, retention, backups, quotas and tenant isolation. No independent security audit has been conducted.
