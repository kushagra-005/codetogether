# API reference

All paths below are relative to /api/v1. Body fields use JSON. A trailing question mark indicates an optional field. Import docs/openapi.json into an OpenAPI viewer for the HTTP route inventory. Success bodies vary by route. Errors return an error string alongside the HTTP status.

| Method | Path | Request fields | Access |
| --- | --- | --- | --- |
| GET | `/auth/options` | — | Public |
| POST | `/auth/mail/{kind}` | email | Public |
| POST | `/auth/confirm/{kind}` | token, password? | Public |
| POST | `/auth/change-password` | current, password | Session |
| GET | `/auth/oauth/{provider}` | — | Public |
| GET | `/auth/oauth/{provider}/callback` | — | Public |
| POST | `/auth/register` | name, email, password | Public |
| POST | `/auth/login` | email, password | Public |
| GET | `/auth/me` | — | Session |
| PATCH | `/auth/me` | name, prefs | Session |
| POST | `/auth/logout` | — | Session |
| GET | `/challenges` | — | Session |
| POST | `/projects/{pid}/challenges/{cid}/submit` | fid | Session |
| GET | `/capabilities` | — | Session |
| POST | `/projects/{pid}/run` | fid, input? | Session |
| GET | `/projects/{pid}/runs` | — | Session |
| POST | `/projects/{pid}/assist` | question, files? | Session |
| POST | `/github/browse` | owner, repo, branch? | Session |
| POST | `/github/import` | owner, repo, branch?, paths | Session |
| GET | `/projects` | — | Session |
| POST | `/projects` | name, description?, template | Session |
| POST | `/join` | code | Session |
| GET | `/activity` | — | Session |
| GET | `/snippets` | — | Session |
| POST | `/snippets` | title, language, body | Session |
| DELETE | `/snippets/{sid}` | — | Session |
| GET | `/projects/{pid}` | — | Session |
| PUT | `/projects/{pid}/favorite` | favorite | Session |
| POST | `/projects/{pid}/files` | path, kind?, body? | Session |
| POST | `/projects/{pid}/rooms` | name | Session |
| POST | `/projects/{pid}/invites` | room, role | Session |
| GET | `/projects/{pid}/chat/{rid}` | — | Session |
| POST | `/projects/{pid}/tasks` | title | Session |
| PATCH | `/projects/{pid}/tasks/{tid}` | status | Session |
| GET | `/projects/{pid}/files/{fid}/text` | — | Session |
| GET | `/projects/{pid}/files/{fid}/versions` | — | Session |
| POST | `/projects/{pid}/files/{fid}/versions` | name | Session |
| POST | `/projects/{pid}/files/{fid}/restore/{vid}` | — | Session |
| GET | `/projects/{pid}/board` | — | Session |
| POST | `/projects/{pid}/board` | points, color | Session |
| DELETE | `/projects/{pid}/board/{sid}` | — | Session |
| POST | `/projects/{pid}/organize` | fid, action, path | Session |
| GET | `/health` | — | Public |
| GET | `/preview-frame` | — | Public |

Private project routes additionally check membership. Creating rooms or invitations requires the owner role. File mutations require editor or owner access. Chat and project reads allow all project members. The practice grader and execution service require a writable membership.

## Socket protocol

A Socket.IO connection uses the same session cookie as REST. Client requests accept a payload and an acknowledgement callback. Successful acknowledgements contain data, failures contain error.

| Event | Direction | Payload or behavior |
| --- | --- | --- |
| enter | Client to server | room UUID. Joins the authorized room, leaves the previous room and updates presence. |
| open | Client to server | fid. Selects a project file and returns the full base64 Yjs state. |
| edit | Client to server | fid, unique operation id, base64 patch. Requires write access. |
| cursor | Client to server | fid, base64 Yjs relative anchor and head. |
| chat | Client to server | body, up to 3000 characters. Uses the authenticated room and author. |
| patch | Server to clients | fid and patch. Sent to clients viewing the affected file. |
| presence, cursor, cursor-left | Server to clients | Current room participants and file-specific cursor updates. |
| tree, board-update, message | Server to clients | Refresh project metadata, refresh the drawing board, or append a saved message. |

For concrete requests and expected response bodies, see tests/core.test.mjs and tests/providers.test.mjs.
