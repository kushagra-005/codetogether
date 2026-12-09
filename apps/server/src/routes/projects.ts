import { Router } from "express";
import { z } from "zod";
import * as Y from "yjs";
import type { Server } from "socket.io";
import { db, tx, type Store } from "../../../../packages/database/db.ts";
import { templates } from "../../../../packages/shared/templates.ts";
import {
  auth,
  id,
  now,
  need,
  cleanPath,
  grant,
  token,
  digest,
} from "../security.ts";
import { event, state, readDoc, encode } from "../services/documents.ts";
export const title = z.string().trim().min(1).max(80);
export async function addFile(
  s: Store,
  pid: string,
  path: string,
  kind: string,
  body = "",
) {
  cleanPath(path);
  const parts = path.split("/");
  for (let i = 1; i < parts.length; i++) {
    const folder = parts.slice(0, i).join("/");
    const existing = (
      await s.all("SELECT kind FROM files WHERE pid=? AND path=?", pid, folder)
    )[0];
    if (!existing)
      await s.run(
        "INSERT INTO files VALUES(?,?,?,?,?)",
        id(),
        pid,
        folder,
        "folder",
        "",
      );
    else
      need(existing.kind === "folder", 409, "A file occupies a parent folder.");
  }
  need(
    !(await s.all("SELECT id FROM files WHERE pid=? AND path=?", pid, path))
      .length,
    409,
    "This path already exists.",
  );
  need(
    Number(
      (await s.all("SELECT COUNT(*) AS n FROM files WHERE pid=?", pid))[0].n,
    ) < 200,
    409,
    "Project file limit reached.",
  );
  const fid = id();
  await s.run(
    "INSERT INTO files VALUES(?,?,?,?,?)",
    fid,
    pid,
    path,
    kind,
    kind === "file" ? state(body) : "",
  );
  return fid;
}
export async function createProject(
  uid: string,
  name: string,
  desc: string,
  template: string,
  files = templates[template],
) {
  const pid = id(),
    rid = id();
  await tx(async (s) => {
    need(
      (
        await s.all(
          "SELECT pid FROM members WHERE uid=? AND role=?",
          uid,
          "owner",
        )
      ).length < 80,
      409,
      "Project limit reached.",
    );
    await s.run(
      "INSERT INTO projects VALUES(?,?,?,?,?)",
      pid,
      name,
      desc,
      template,
      now(),
    );
    await s.run(
      "INSERT INTO members(pid,uid,role) VALUES(?,?,?)",
      pid,
      uid,
      "owner",
    );
    await s.run(
      "INSERT INTO rooms VALUES(?,?,?,?)",
      rid,
      pid,
      "Main room",
      now(),
    );
    for (const [p, b] of Object.entries(files))
      await addFile(s, pid, p, "file", b);
    await event(s, pid, uid, "Created project");
  });
  return { id: pid, room: rid };
}
export function projectRoutes(io: Server) {
  const r = Router();
  r.use(auth);
  r.get("/projects", async (req, res) =>
    res.json(
      await db.all(
        "SELECT p.*,m.role,m.favorite,(SELECT COUNT(*) FROM files f WHERE f.pid=p.id AND kind='file') AS files,(SELECT COUNT(*) FROM members n WHERE n.pid=p.id) AS members,(SELECT MAX(a.created) FROM activity a WHERE a.pid=p.id) AS updated FROM projects p JOIN members m ON m.pid=p.id WHERE m.uid=? ORDER BY updated DESC",
        req.uid,
      ),
    ),
  );
  r.post("/projects", async (req, res) => {
    const v = z
      .object({
        name: title,
        description: z.string().max(500).default(""),
        template: z.enum(Object.keys(templates) as [string, ...string[]]),
      })
      .parse(req.body);
    res
      .status(201)
      .json(await createProject(req.uid, v.name, v.description, v.template));
  });
  r.post("/join", async (req, res) => {
    const { code } = z
      .object({ code: z.string().min(32).max(100) })
      .parse(req.body);
    const i = (
      await db.all(
        "SELECT i.role,r.pid,r.id FROM invites i JOIN rooms r ON r.id=i.rid WHERE i.token=? AND i.expires>?",
        digest(code),
        now(),
      )
    )[0];
    need(i, 404, "Invitation expired or unavailable.");
    await db.run(
      "INSERT INTO members(pid,uid,role) VALUES(?,?,?) ON CONFLICT DO NOTHING",
      i.pid,
      req.uid,
      i.role,
    );
    res.json({ id: i.pid, room: i.id });
  });
  r.get("/activity", async (req, res) =>
    res.json(
      await db.all(
        "SELECT a.*,p.name AS project,u.name AS author FROM activity a JOIN members m ON m.pid=a.pid JOIN projects p ON p.id=a.pid JOIN users u ON u.id=a.uid WHERE m.uid=? ORDER BY a.created DESC LIMIT 50",
        req.uid,
      ),
    ),
  );
  r.get("/snippets", async (req, res) =>
    res.json(
      await db.all(
        "SELECT * FROM snippets WHERE uid=? ORDER BY created DESC LIMIT 100",
        req.uid,
      ),
    ),
  );
  r.post("/snippets", async (req, res) => {
    const b = z
      .object({
        title,
        language: z.string().max(32),
        body: z.string().min(1).max(32000),
      })
      .parse(req.body);
    await db.run(
      "INSERT INTO snippets VALUES(?,?,?,?,?,?)",
      id(),
      req.uid,
      b.title,
      b.language,
      b.body,
      now(),
    );
    res.status(201).json({ ok: true });
  });
  r.delete("/snippets/:sid", async (req, res) => {
    await db.run(
      "DELETE FROM snippets WHERE id=? AND uid=?",
      req.params.sid,
      req.uid,
    );
    res.json({ ok: true });
  });
  r.use("/projects/:pid", async (req, _res, next) => {
    await grant(req.uid, req.params.pid);
    next();
  });
  r.get("/projects/:pid", async (req, res) => {
    const pid = req.params.pid;
    const [p, files, rooms, members, tasks] = await Promise.all([
      db.all("SELECT * FROM projects WHERE id=?", pid),
      db.all("SELECT id,path,kind FROM files WHERE pid=? ORDER BY path", pid),
      db.all(
        "SELECT id,name,created FROM rooms WHERE pid=? ORDER BY created",
        pid,
      ),
      db.all(
        "SELECT u.id,u.name,m.role FROM members m JOIN users u ON m.uid=u.id WHERE m.pid=?",
        pid,
      ),
      db.all("SELECT * FROM tasks WHERE pid=? ORDER BY created", pid),
    ]);
    res.json({
      ...p[0],
      files,
      rooms,
      members,
      tasks,
      role: await grant(req.uid, pid),
    });
  });
  r.put("/projects/:pid/favorite", async (req, res) => {
    await db.run(
      "UPDATE members SET favorite=? WHERE uid=? AND pid=?",
      z.boolean().parse(req.body.favorite) ? 1 : 0,
      req.uid,
      req.params.pid,
    );
    res.json({ ok: true });
  });
  r.post("/projects/:pid/files", async (req, res) => {
    const p = req.params.pid;
    await grant(req.uid, p, "write");
    const b = z
      .object({
        path: z.string(),
        kind: z.enum(["file", "folder"]).default("file"),
        body: z.string().max(120000).default(""),
      })
      .parse(req.body);
    const f = await tx(async (s) => {
      const f = await addFile(s, p, b.path, b.kind, b.body);
      await event(s, p, req.uid, "Created " + b.path);
      return f;
    });
    io.to("p" + p).emit("tree");
    res.status(201).json({ id: f });
  });
  r.post("/projects/:pid/rooms", async (req, res) => {
    const pid = req.params.pid;
    await grant(req.uid, pid, "owner");
    const name = title.parse(req.body.name),
      rid = id();
    await db.run("INSERT INTO rooms VALUES(?,?,?,?)", rid, pid, name, now());
    io.to("p" + pid).emit("tree");
    res.status(201).json({ id: rid });
  });
  r.post("/projects/:pid/invites", async (req, res) => {
    await grant(req.uid, req.params.pid, "owner");
    const b = z
      .object({ room: z.string().uuid(), role: z.enum(["viewer", "editor"]) })
      .parse(req.body);
    need(
      (
        await db.all(
          "SELECT id FROM rooms WHERE id=? AND pid=?",
          b.room,
          req.params.pid,
        )
      ).length,
      404,
      "Room not found.",
    );
    const t = token();
    await db.run(
      "INSERT INTO invites VALUES(?,?,?,?)",
      digest(t),
      b.room,
      b.role,
      now() + 86400000,
    );
    res.status(201).json({ code: t, expiresInHours: 24 });
  });
  r.get("/projects/:pid/chat/:rid", async (req, res) => {
    need(
      (
        await db.all(
          "SELECT id FROM rooms WHERE id=? AND pid=?",
          req.params.rid,
          req.params.pid,
        )
      ).length,
      404,
      "Room unavailable.",
    );
    const before = Number(req.query.before || now() + 1);
    res.json(
      (
        await db.all(
          "SELECT m.id,m.body,m.created,u.name,m.uid FROM messages m JOIN users u ON u.id=m.uid WHERE rid=? AND m.created<? ORDER BY m.created DESC LIMIT 50",
          req.params.rid,
          before,
        )
      ).reverse(),
    );
  });
  r.post("/projects/:pid/tasks", async (req, res) => {
    await grant(req.uid, req.params.pid, "write");
    await db.run(
      "INSERT INTO tasks VALUES(?,?,?,?,?)",
      id(),
      req.params.pid,
      title.parse(req.body.title),
      "To do",
      now(),
    );
    io.to("p" + req.params.pid).emit("tree");
    res.status(201).json({ ok: true });
  });
  r.patch("/projects/:pid/tasks/:tid", async (req, res) => {
    await grant(req.uid, req.params.pid, "write");
    await db.run(
      "UPDATE tasks SET status=? WHERE id=? AND pid=?",
      z.enum(["To do", "In progress", "Review", "Done"]).parse(req.body.status),
      req.params.tid,
      req.params.pid,
    );
    io.to("p" + req.params.pid).emit("tree");
    res.json({ ok: true });
  });
  r.use("/projects/:pid/files/:fid", async (req, _res, next) => {
    need(
      (
        await db.all(
          "SELECT id FROM files WHERE pid=? AND id=?",
          req.params.pid,
          req.params.fid,
        )
      ).length,
      404,
      "File not found.",
    );
    next();
  });
  r.get("/projects/:pid/files/:fid/text", async (req, res) => {
    const d = await readDoc(db, req.params.fid);
    res.json({ text: d.doc.getText("code").toString() });
  });
  r.get("/projects/:pid/files/:fid/versions", async (req, res) =>
    res.json(
      await db.all(
        "SELECT v.*,u.name AS author FROM versions v JOIN users u ON u.id=v.uid WHERE fid=? ORDER BY created DESC LIMIT 60",
        req.params.fid,
      ),
    ),
  );
  r.post("/projects/:pid/files/:fid/versions", async (req, res) => {
    await grant(req.uid, req.params.pid, "write");
    const n = title.parse(req.body.name);
    await tx(async (s) => {
      const { doc } = await readDoc(s, req.params.fid);
      await s.run(
        "INSERT INTO versions VALUES(?,?,?,?,?,?)",
        id(),
        req.params.fid,
        req.uid,
        n,
        doc.getText("code").toString(),
        now(),
      );
    });
    res.status(201).json({ ok: true });
  });
  r.post("/projects/:pid/files/:fid/restore/:vid", async (req, res) => {
    const { pid, fid, vid } = req.params;
    await grant(req.uid, pid, "write");
    const patch = await tx(async (s) => {
      const v = (
        await s.all("SELECT * FROM versions WHERE id=? AND fid=?", vid, fid)
      )[0];
      need(v, 404, "Checkpoint not found.");
      const { doc } = await readDoc(s, fid);
      const text = doc.getText("code");
      await s.run(
        "INSERT INTO versions VALUES(?,?,?,?,?,?)",
        id(),
        fid,
        req.uid,
        "Before restoring " + v.name,
        text.toString(),
        now(),
      );
      const sv = Y.encodeStateVector(doc);
      doc.transact(() => {
        text.delete(0, text.length);
        text.insert(0, v.body);
      });
      const patch = encode(Y.encodeStateAsUpdate(doc, sv));
      await s.run(
        "INSERT INTO edits VALUES(?,?,?,?,?)",
        id(),
        fid,
        req.uid,
        patch,
        now(),
      );
      await event(s, pid, req.uid, "Restored checkpoint");
      return patch;
    });
    io.to("f" + fid).emit("patch", { fid, patch });
    res.json({ ok: true });
  });
  return r;
}
