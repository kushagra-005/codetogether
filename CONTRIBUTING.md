# Contributing

Use Node 24.10+ and install from the lockfile with npm ci. Develop on a separate branch. For changes to permissions or collaborative editing, add a test with two independently authenticated users. Use a temporary database for test data. Keep provider credentials outside the repository.

Run npm run lint, npm run build, npm test and npm run test:e2e before proposing a change. Update PROJECT_STATUS.md with implementation and verification evidence. Use a short conventional commit subject, such as feat(editor) or fix(rooms), and describe how a reviewer can reproduce the expected behavior.
