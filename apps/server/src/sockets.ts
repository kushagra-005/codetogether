import { Server, type Socket } from "socket.io";
import { z } from "zod";
import * as Y from "yjs";
import { db, tx } from "../../../packages/database/db.ts";
import { identity, grant, id, now, need } from "./security.ts";
import { readDoc, encode, event } from "./services/documents.ts";
const active = new Map<
  string,
  {
    uid: string;
    name: string;
    room: string;
    pid: string;
    fid: string;
    color: string;
    role: string;
  }
>();
const tones = ["#a891fd", "#6ddcd1", "#ffae8b", "#94befd", "#e5a4d5"];
export function sockets(io: Server) {
  io.on("connection", (s: Socket) => {
    const sendPresence = (room: string) => {
      if (room)
        io.to("r" + room).emit(
          "presence",
          [...active.entries()]
            .filter(([, u]) => u.room === room)
            .map(([sid, u]) => ({ ...u, sid })),
        );
    };
    let recent = 0,
      since = now();
    let tail = Promise.resolve();
    function on(name: string, fn: (b: any, uid: string) => Promise<unknown>) {
      s.on(name, (b, ack) => {
        if (typeof ack !== "function") return;
        if (now() - since > 10000) {
          recent = 0;
          since = now();
        }
        if (++recent > 650) return ack({ error: "Slow down and retry." });
        tail = tail.then(async () => {
          try {
            const uid = await identity(s.handshake.headers.cookie);
            need(uid, 401, "Session expired.");
            ack({ data: await fn(b, uid) });
          } catch (e) {
            ack({ error: e instanceof Error ? e.message : "Request failed" });
          }
        });
      });
    }
    on("enter", async (b, uid) => {
      const { room } = z.object({ room: z.string().uuid() }).parse(b);
      const r = (await db.all("SELECT pid FROM rooms WHERE id=?", room))[0];
      need(r, 404, "Room unavailable.");
      const role = await grant(uid, r.pid);
      const name = (await db.all("SELECT name FROM users WHERE id=?", uid))[0]
        .name;
      const prev = active.get(s.id);
      if (prev) {
        s.leave("f" + prev.fid);
        s.leave("r" + prev.room);
        s.leave("p" + prev.pid);
      }
      active.set(s.id, {
        room,
        pid: r.pid,
        name,
        uid,
        role,
        fid: "",
        color: tones[uid.charCodeAt(0) % tones.length],
      });
      s.join("r" + room);
      s.join("p" + r.pid);
      if (prev) sendPresence(prev.room);
      sendPresence(room);
      return { role };
    });
    on("open", async (b, uid) => {
      const a = active.get(s.id);
      need(a, 403, "Join a room first.");
      await grant(uid, a.pid);
      const fid = z.string().uuid().parse(b.fid);
      const f = (
        await db.all(
          "SELECT id FROM files WHERE id=? AND pid=? AND kind=?",
          fid,
          a.pid,
          "file",
        )
      )[0];
      need(f, 404, "File unavailable.");
      s.leave("f" + a.fid);
      a.fid = fid;
      s.join("f" + fid);
      const { doc } = await readDoc(db, fid);
      sendPresence(a.room);
      return { patch: encode(Y.encodeStateAsUpdate(doc)) };
    });
    on("edit", async (b, uid) => {
      const a = active.get(s.id);
      need(a && a.fid === b.fid, 403, "Open this file first.");
      await grant(uid, a.pid, "write");
      const patch = z.string().min(2).max(250000).parse(b.patch);
      const eid = z.string().uuid().parse(b.id);
      await tx(async (st) => {
        if (
          (
            await st.all(
              "SELECT id FROM edits WHERE id=? AND fid=?",
              eid,
              a.fid,
            )
          ).length
        )
          return;
        const { doc } = await readDoc(st, a.fid);
        Y.applyUpdate(doc, Buffer.from(patch, "base64"));
        need(
          doc.getText("code").length <= 160000 &&
            Y.encodeStateAsUpdate(doc).length <= 1500000,
          413,
          "Document limit reached.",
        );
        await st.run(
          "INSERT INTO edits VALUES(?,?,?,?,?)",
          eid,
          a.fid,
          uid,
          patch,
          now(),
        );
        const count = Number(
          (
            await st.all("SELECT COUNT(*) AS n FROM edits WHERE fid=?", a.fid)
          )[0].n,
        );
        if (count >= 64) {
          await st.run(
            "UPDATE files SET state=? WHERE id=?",
            encode(Y.encodeStateAsUpdate(doc)),
            a.fid,
          );
          await st.run("DELETE FROM edits WHERE fid=?", a.fid);
        }
        if (count === 1 || count % 20 === 0)
          await event(st, a.pid, uid, "Edited a file");
      });
      s.to("f" + a.fid).emit("patch", { fid: a.fid, patch });
      return true;
    });
    on("cursor", async (b, uid) => {
      const a = active.get(s.id);
      need(a && a.fid === b.fid, 403, "File unavailable.");
      await grant(uid, a.pid);
      const v = z
        .object({ anchor: z.string().max(512), head: z.string().max(512) })
        .parse(b);
      s.to("f" + a.fid).emit("cursor", {
        ...v,
        sid: s.id,
        fid: a.fid,
        name: a.name,
        color: a.color,
      });
      return true;
    });
    on("chat", async (b, uid) => {
      const a = active.get(s.id);
      need(a, 403, "Join first.");
      await grant(uid, a.pid);
      const body = z.string().trim().min(1).max(3000).parse(b.body);
      const m = { id: id(), uid, name: a.name, body, created: now() };
      await db.run(
        "INSERT INTO messages VALUES(?,?,?,?,?)",
        m.id,
        a.room,
        uid,
        body,
        m.created,
      );
      io.to("r" + a.room).emit("message", m);
      return m;
    });
    s.on("disconnect", () => {
      const a = active.get(s.id);
      active.delete(s.id);
      if (a) {
        sendPresence(a.room);
        io.to("f" + a.fid).emit("cursor-left", s.id);
      }
    });
  });
}
