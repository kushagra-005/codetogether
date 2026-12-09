# Learn the project through one edit

Imagine you and a classmate are writing a C++ stack together. You open main.cpp, type a push function and ask your classmate to test it.

| What you do | What happens in the code |
| --- | --- |
| Click Create project | React sends an HTTP request to Express. The server validates your session and creates a project, an owner membership, a room and starter files in one database transaction. |
| Invite your classmate | The server generates a random token, stores its digest and expiry, and builds a link. Accepting it adds the signed-in classmate to the project with the permitted role. |
| Type a function | Monaco is the editor you see. Yjs represents text as a shared document. The Monaco binding translates keystrokes into Yjs operations. |
| See your classmate’s edit | Socket.IO carries the operation to the server. The server saves it, then sends it to the other open clients. Each applies it to the same shared document. |
| Briefly lose Wi-Fi | Pending edits stay in the browser. When the server is reachable again, the client merges the server’s state and retries pending edits. Refreshing without a network connection cannot launch the full app. |
| Run your program | Express sends the saved source and standard input to the configured Judge0 service and polls for its result. The provider supplies output, errors, time and memory. |
| Ask for an explanation | Select the file and ask CodeMate a question. The server checks file access and context limits before making the AI request. The response is displayed as a suggestion. |
| Restore a checkpoint | The old version is compared with current text. Restoring it also creates a checkpoint of the current text so you can reverse the decision. |

## Three interview questions

**Why are both REST and sockets used?** Creating a project is a single request with one response. Collaborative edits, presence and chat need a continuing connection through which the server can notify peers as events happen.

**What breaks if each client uploads its entire file on every change?** Two students can start with the same copy and modify it before either receives the other update. Replacing the whole file can discard a change. Yjs operations preserve the identity of edits so replicas can merge concurrent modifications.

**What did you actually test?** Open two separate browser contexts, sign in as different users, accept an invitation and edit the same line. Disconnect one browser, type, reconnect, then compare both views. The automated tests repeat this workflow. Separate API tests verify private project access, viewer restrictions, chat persistence and recovery after a server restart.

## Read the implementation in order

Start in apps/web/src/pages/Dashboard.tsx. Follow project creation in apps/server/src/routes/projects.ts. Read apps/web/src/components/Editor.tsx alongside apps/server/src/sockets.ts. Finally, read the concurrency and restore tests in tests/core.test.mjs. Trace one edit before reading the optional integrations.
