import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { once } from "node:events";
import * as Y from "yjs";
import { io } from "socket.io-client";
const dir = await mkdtemp(path.join(os.tmpdir(), "ct-test-")),
  port = 4283,
  base = "http://127.0.0.1:" + port;
let server;
const sockets = [];
async function start() {
  server = spawn(process.execPath, ["apps/server/src/main.ts"], {
    env: {
      ...process.env,
      PORT: String(port),
      SQLITE_PATH: path.join(dir, "db.sqlite"),
      DEV_MAIL_DIR: dir,
      RESEND_API_KEY: "",
      REQUIRE_VERIFIED_EMAIL: "false",
      DATABASE_URL: "",
      OPENAI_API_KEY: "",
      JUDGE0_URL: "",
      NODE_ENV: "test",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  server.stderr.on("data", (x) => (log += x));
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(base + "/api/v1/health")).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 60));
  }
  throw Error("Server startup failed " + log);
}
async function stop() {
  if (server?.exitCode === null) {
    const done = once(server, "exit");
    server.kill();
    await done;
  }
}
async function req(url, method = "GET", body, cookie) {
  const r = await fetch(base + "/api/v1" + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    status: r.status,
    data: await r.json(),
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
}
const rpc = (s, n, b) =>
  new Promise((resolve, reject) =>
    s.timeout(4000).emit(n, b, (e, r) => (e ? reject(e) : resolve(r))),
  );
async function client(cookie, room, fid) {
  const s = io(base, {
    extraHeaders: { Cookie: cookie },
    transports: ["websocket"],
    forceNew: true,
  });
  sockets.push(s);
  await once(s, "connect");
  assert.ok((await rpc(s, "enter", { room })).data);
  const { data } = await rpc(s, "open", { fid });
  const d = new Y.Doc();
  Y.applyUpdate(d, Buffer.from(data.patch, "base64"));
  return { s, d };
}
const asPatch = (d, edit) => {
  const v = Y.encodeStateVector(d);
  edit(d.getText("code"));
  return Buffer.from(Y.encodeStateAsUpdate(d, v)).toString("base64");
};
let a, b, c, v, pid, room, fid, viewerInvite, editorInvite;
const pass = "integration-test-password";
before(start);
after(async () => {
  for (const s of sockets) s.disconnect();
  await stop();
  await rm(dir, { recursive: true, force: true });
});
test("register, log in, and protect private projects", async () => {
  for (const name of ["Alice", "Beto", "Cleo", "Vera"]) {
    const body = { name, email: name + "@example.test", password: pass };
    assert.equal((await req("/auth/register", "POST", body)).status, 201);
    const r = await req("/auth/login", "POST", body);
    assert.ok(r.cookie);
    if (name === "Alice") a = r.cookie;
    if (name === "Beto") b = r.cookie;
    if (name === "Cleo") c = r.cookie;
    if (name === "Vera") v = r.cookie;
  }
  assert.equal(
    (
      await req("/auth/login", "POST", {
        email: "Alice@example.test",
        password: "incorrect-password",
      })
    ).status,
    401,
  );
  const d = await req(
    "/projects",
    "POST",
    { name: "Lab", template: "JavaScript" },
    a,
  );
  assert.equal(d.status, 201);
  pid = d.data.id;
  room = d.data.room;
  assert.equal(
    (await req("/projects/" + pid, "GET", undefined, c)).status,
    404,
  );
  assert.equal((await req("/projects/" + pid)).status, 401);
  fid = (await req("/projects/" + pid, "GET", undefined, a)).data.files[0].id;
});
test("nested files, invalid paths and unique paths", async () => {
  const u = "/projects/" + pid + "/files";
  assert.equal(
    (await req(u, "POST", { path: "src/lib/hello.py" }, a)).status,
    201,
  );
  assert.equal(
    (await req(u, "POST", { path: "src/lib/hello.py" }, a)).status,
    409,
  );
  assert.equal(
    (await req(u, "POST", { path: "../hidden.txt" }, a)).status,
    400,
  );
  assert.equal(
    (await req("/projects/" + pid, "GET", undefined, a)).data.files.filter(
      (f) => f.kind === "folder",
    ).length,
    2,
  );
});
test("editor and spectator join via expiring, role-scoped links", async () => {
  for (const [who, role] of [
    [b, "editor"],
    [v, "viewer"],
  ]) {
    const inv = await req(
      "/projects/" + pid + "/invites",
      "POST",
      { room, role },
      a,
    );
    assert.equal(inv.status, 201);
    if (role === "viewer") viewerInvite = inv.data.code;
    else editorInvite = inv.data.code;
    assert.equal(
      (await req("/join", "POST", { code: inv.data.code }, who)).status,
      200,
    );
  }
  assert.notEqual(viewerInvite, editorInvite);
  assert.equal(
    (
      await req(
        "/projects/" + pid + "/files",
        "POST",
        { path: "blocked.py" },
        v,
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await req(
        "/projects/" + pid + "/invites",
        "POST",
        { room, role: "editor" },
        b,
      )
    ).status,
    403,
  );
});
test("concurrent same-offset edits merge, replay is idempotent, cursor and chat events arrive", async () => {
  const x = await client(a, room, fid),
    y = await client(b, room, fid);
  const p = asPatch(x.d, (t) => t.insert(0, "alice")),
    q = asPatch(y.d, (t) => t.insert(0, "beto"));
  const op = { fid, patch: p, id: crypto.randomUUID() };
  const patches = await Promise.all([
    rpc(x.s, "edit", op),
    rpc(y.s, "edit", { fid, patch: q, id: crypto.randomUUID() }),
  ]);
  assert.ok(patches.every((r) => r.data));
  assert.ok((await rpc(x.s, "edit", op)).data);
  Y.applyUpdate(x.d, Buffer.from(q, "base64"));
  Y.applyUpdate(y.d, Buffer.from(p, "base64"));
  assert.equal(x.d.getText("code").toString(), y.d.getText("code").toString());
  const text = (
    await req(
      "/projects/" + pid + "/files/" + fid + "/text",
      "GET",
      undefined,
      a,
    )
  ).data.text;
  assert.equal(text, x.d.getText("code").toString());
  assert.ok(text.includes("alice") && text.includes("beto"));
  const pos = Buffer.from(
    Y.encodeRelativePosition(
      Y.createRelativePositionFromTypeIndex(x.d.getText("code"), 3),
    ),
  ).toString("base64");
  const cursor = once(y.s, "cursor");
  await rpc(x.s, "cursor", { fid, anchor: pos, head: pos });
  assert.equal((await cursor)[0].name, "Alice");
  const recv = once(y.s, "message");
  await rpc(x.s, "chat", { body: "Pair check" });
  assert.equal((await recv)[0].body, "Pair check");
  assert.equal(
    (await req("/projects/" + pid + "/chat/" + room, "GET", undefined, b))
      .data[0].body,
    "Pair check",
  );
  const observer = await client(v, room, fid);
  assert.match((await rpc(observer.s, "edit", op)).error, /role/);
  const s = io(base, {
    extraHeaders: { Cookie: c },
    transports: ["websocket"],
    forceNew: true,
  });
  sockets.push(s);
  await once(s, "connect");
  assert.ok((await rpc(s, "enter", { room })).error);
});
test("restore creates a recovery checkpoint and signals peers", async () => {
  const route = "/projects/" + pid + "/files/" + fid;
  assert.equal(
    (await req(route + "/versions", "POST", { name: "First" }, a)).status,
    201,
  );
  const first = (await req(route + "/versions", "GET", undefined, a)).data[0];
  const x = await client(a, room, fid);
  const patch = asPatch(x.d, (t) => t.insert(0, "later "));
  await rpc(x.s, "edit", { fid, patch, id: crypto.randomUUID() });
  const received = once(x.s, "patch");
  await req(route + "/restore/" + first.id, "POST", {}, a);
  assert.ok((await received)[0].patch);
  const versions = (await req(route + "/versions", "GET", undefined, a)).data;
  assert.ok(versions.some((v) => v.body.startsWith("later ")));
  assert.equal(
    (await req(route + "/text", "GET", undefined, a)).data.text,
    first.body,
  );
});
test("missing providers return explicit errors, credentials excluded, tasks and snippets persist", async () => {
  assert.equal(
    (await req("/projects/" + pid + "/run", "POST", { fid, input: "" }, a))
      .status,
    503,
  );
  assert.equal(
    (
      await req(
        "/projects/" + pid + "/assist",
        "POST",
        { question: "Explain this", files: [] },
        a,
      )
    ).status,
    503,
  );
  assert.equal(
    (
      await req(
        "/projects/" + pid + "/assist",
        "POST",
        { question: 'password="dummy-private-value"', files: [] },
        a,
      )
    ).status,
    400,
  );
  await req("/projects/" + pid + "/tasks", "POST", { title: "Review" }, a);
  const task = (await req("/projects/" + pid, "GET", undefined, a)).data
    .tasks[0];
  await req(
    "/projects/" + pid + "/tasks/" + task.id,
    "PATCH",
    { status: "Done" },
    b,
  );
  assert.equal(
    (await req("/projects/" + pid, "GET", undefined, b)).data.tasks[0].status,
    "Done",
  );
  await req(
    "/snippets",
    "POST",
    { title: "test", language: "python", body: "x = 1" },
    a,
  );
  assert.equal((await req("/snippets", "GET", undefined, b)).data.length, 0);
});
test("sessions, documents and messages survive a server restart", async () => {
  for (const s of sockets) s.disconnect();
  await stop();
  await start();
  assert.equal((await req("/auth/me", "GET", undefined, a)).status, 200);
  assert.match(
    (
      await req(
        "/projects/" + pid + "/files/" + fid + "/text",
        "GET",
        undefined,
        a,
      )
    ).data.text,
    /alice/,
  );
  assert.equal(
    (await req("/projects/" + pid + "/chat/" + room, "GET", undefined, b)).data
      .length,
    1,
  );
});
test("organize nested folders and persist whiteboard strokes with spectator access", async () => {
  let project = (await req("/projects/" + pid, "GET", undefined, a)).data;
  const folder = project.files.find((f) => f.path === "src");
  assert.equal(
    (
      await req(
        "/projects/" + pid + "/organize",
        "POST",
        { action: "copy", fid: folder.id, path: "backup" },
        a,
      )
    ).status,
    200,
  );
  assert.equal(
    (
      await req(
        "/projects/" + pid + "/organize",
        "POST",
        { action: "move", fid: folder.id, path: "modules" },
        b,
      )
    ).status,
    200,
  );
  project = (await req("/projects/" + pid, "GET", undefined, b)).data;
  assert.ok(project.files.some((f) => f.path === "modules/lib/hello.py"));
  assert.ok(project.files.some((f) => f.path === "backup/lib/hello.py"));
  const route = "/projects/" + pid + "/board",
    stroke = {
      points: [
        [0, 0],
        [90, 30],
      ],
      color: "#aa96ff",
    };
  const saved = await req(route, "POST", stroke, a);
  assert.equal(saved.status, 201);
  assert.equal((await req(route, "GET", undefined, b)).data.length, 1);
  assert.equal((await req(route, "POST", stroke, v)).status, 403);
  await req(route + "/" + saved.data.id, "DELETE", undefined, a);
  assert.equal((await req(route, "GET", undefined, b)).data.length, 0);
});
test("challenge catalog exposes examples and keeps the private test set on the server", async () => {
  const r = await req("/challenges", "GET", undefined, a);
  assert.equal(r.data.problems.length, 3);
  assert.ok(
    r.data.problems.every((p) => Array.isArray(p.example) && !("cases" in p)),
  );
  const route = "/projects/" + pid + "/challenges/quiet-streak/submit";
  assert.equal((await req(route, "POST", { fid }, v)).status, 403);
  assert.equal((await req(route, "POST", { fid }, a)).status, 503);
});
test("verification and password recovery links are single-use and reset invalidates previous sessions", async () => {
  for (const kind of ["verify", "reset"]) {
    const r = await req("/auth/mail/" + kind, "POST", {
      email: "Cleo@example.test",
    });
    assert.equal(r.status, 200);
    const line = (await readFile(path.join(dir, "dev-mailbox.log"), "utf8"))
      .trim()
      .split("\n")
      .at(-1);
    const token = new URL(JSON.parse(line).url).hash.slice(1);
    const body = { token, password: "updated-test-passphrase" };
    assert.equal(
      (await req("/auth/confirm/" + kind, "POST", body)).status,
      200,
    );
    assert.equal(
      (await req("/auth/confirm/" + kind, "POST", body)).status,
      400,
    );
  }
  assert.equal((await req("/auth/me", "GET", undefined, c)).status, 401);
  assert.equal(
    (
      await req("/auth/login", "POST", {
        email: "cleo@example.test",
        password: "updated-test-passphrase",
      })
    ).status,
    200,
  );
});
