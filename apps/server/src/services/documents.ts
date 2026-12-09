import * as Y from "yjs";
import {
  db,
  tx,
  type Row,
  type Store,
} from "../../../../packages/database/db.ts";
import { id, now, need } from "../security.ts";
export const encode = (b: Uint8Array) => Buffer.from(b).toString("base64");
export function state(text: string) {
  const d = new Y.Doc();
  d.getText("code").insert(0, text);
  return encode(Y.encodeStateAsUpdate(d));
}
export async function readDoc(
  s: Store,
  fid: string,
): Promise<{ doc: Y.Doc; f: Row }> {
  // Read a consistent base and patch log, including during compaction.
  if (s === db) return tx((store) => readDoc(store, fid));
  const f = (
    await s.all(
      "SELECT * FROM files WHERE id=?" +
        (process.env.DATABASE_URL && s !== db ? " FOR UPDATE" : ""),
      fid,
    )
  )[0];
  need(f && f.kind === "file", 404, "File not found.");
  const doc = new Y.Doc();
  Y.applyUpdate(doc, Buffer.from(f.state, "base64"));
  for (const u of await s.all(
    "SELECT patch FROM edits WHERE fid=? ORDER BY created,id",
    fid,
  ))
    Y.applyUpdate(doc, Buffer.from(u.patch, "base64"));
  return { doc, f };
}
export const event = (s: Store, pid: string, uid: string, action: string) =>
  s.run(
    "INSERT INTO activity VALUES(?,?,?,?,?)",
    id(),
    pid,
    uid,
    action,
    now(),
  );
export async function fileText(fid: string) {
  return (await readDoc(db, fid)).doc.getText("code").toString();
}
