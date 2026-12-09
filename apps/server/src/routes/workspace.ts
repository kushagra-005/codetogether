import { Router } from "express";
import { z } from "zod";
import type { Server } from "socket.io";
import { db, tx } from "../../../../packages/database/db.ts";
import { grant, auth, need, id, now, cleanPath } from "../security.ts";
import { readDoc, event } from "../services/documents.ts";
import { addFile } from "./projects.ts";
export function workspace(io: Server) {
  const r = Router();
  r.use(auth);
  r.get("/projects/:pid/board", async (req, res) => {
    await grant(req.uid, req.params.pid);
    res.json(
      (
        await db.all(
          "SELECT * FROM board_shapes WHERE pid=? ORDER BY created,id",
          req.params.pid,
        )
      ).map((s) => ({ ...s, points: JSON.parse(s.points) })),
    );
  });
  r.post("/projects/:pid/board", async (req, res) => {
    const pid = req.params.pid;
    await grant(req.uid, pid, "write");
    const b = z
      .object({
        points: z
          .array(
            z.tuple([z.number().min(0).max(800), z.number().min(0).max(450)]),
          )
          .min(2)
          .max(600),
        color: z.enum(["#aa96ff", "#73dbcb", "#f0ae92", "#b8c2d1"]),
      })
      .parse(req.body);
    const shape = { id: id(), ...b, pid, uid: req.uid, created: now() };
    await tx(async (s) => {
      need(
        Number(
          (
            await s.all(
              "SELECT COUNT(*) as n FROM board_shapes WHERE pid=?",
              pid,
            )
          )[0].n,
        ) < 600,
        409,
        "Board stroke limit reached.",
      );
      await s.run(
        "INSERT INTO board_shapes VALUES(?,?,?,?,?,?)",
        shape.id,
        pid,
        req.uid,
        JSON.stringify(b.points),
        b.color,
        shape.created,
      );
    });
    io.to("p" + pid).emit("board-update");
    res.status(201).json(shape);
  });
  r.delete("/projects/:pid/board/:sid", async (req, res) => {
    const pid = req.params.pid;
    await grant(req.uid, pid, "write");
    await db.run(
      "DELETE FROM board_shapes WHERE pid=? AND uid=? AND id=?",
      pid,
      req.uid,
      req.params.sid,
    );
    io.to("p" + pid).emit("board-update");
    res.json({ ok: true });
  });
  r.post("/projects/:pid/organize", async (req, res) => {
    const pid = req.params.pid;
    await grant(req.uid, pid, "write");
    const b = z
      .object({
        fid: z.string().uuid(),
        action: z.enum(["move", "copy"]),
        path: z.string(),
      })
      .parse(req.body);
    const dest = cleanPath(b.path);
    const changed = await tx(async (s) => {
      const list = await s.all(
        "SELECT id,path,kind FROM files WHERE pid=? ORDER BY path",
        pid,
      );
      const source = list.find((f) => f.id === b.fid);
      need(source, 404, "Source unavailable.");
      need(
        !list.some((f) => f.path === dest) &&
          !dest.startsWith(source.path + "/"),
        409,
        "Choose an unused destination outside the selected folder.",
      );
      const below = list.filter(
        (f) => f.id === source.id || f.path.startsWith(source.path + "/"),
      );
      for (const f of below) cleanPath(dest + f.path.slice(source.path.length));
      const parent = dest.split("/").slice(0, -1).join("/");
      if (parent) {
        const exists = list.find((f) => f.path === parent);
        if (exists)
          need(exists.kind === "folder", 409, "Parent must be a folder.");
        else await addFile(s, pid, parent, "folder");
      }
      let fid = source.id;
      for (const f of below) {
        const path = dest + f.path.slice(source.path.length);
        if (b.action === "move") {
          await s.run("UPDATE files SET path=? WHERE id=?", path, f.id);
        } else {
          const body =
            f.kind === "file"
              ? (await readDoc(s, f.id)).doc.getText("code").toString()
              : "";
          const copy = await addFile(s, pid, path, f.kind, body);
          if (f.id === source.id) fid = copy;
        }
      }
      await event(
        s,
        pid,
        req.uid,
        (b.action === "move" ? "Moved " : "Copied ") + source.path,
      );
      return fid;
    });
    io.to("p" + pid).emit("tree");
    res.json({ id: changed });
  });
  return r;
}
