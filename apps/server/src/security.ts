import {
  randomUUID,
  randomBytes,
  createHash,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import type { Request, Response, NextFunction } from "express";
import { db } from "../../../packages/database/db.ts";
export const id = randomUUID,
  now = Date.now,
  token = () => randomBytes(32).toString("base64url"),
  digest = (s: string) => createHash("sha256").update(s).digest("hex");
const kdf = promisify(scrypt);
export async function password(s: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + ((await kdf(s, salt, 64)) as Buffer).toString("hex");
}
export async function verify(s: string, v: string) {
  const [salt, hash] = v.split(":");
  return timingSafeEqual(
    (await kdf(s, salt, 64)) as Buffer,
    Buffer.from(hash, "hex"),
  );
}
export class Fault extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export function need(v: unknown, status: number, msg: string): asserts v {
  if (!v) throw new Fault(status, msg);
}
declare global {
  namespace Express {
    interface Request {
      uid: string;
    }
  }
}
export async function identity(cookie = "") {
  const t = cookie.match(/(?:^|;\s*)ct_session=([\w-]+)/)?.[1];
  return t
    ? ((
        await db.all(
          "SELECT uid FROM sessions WHERE token=? AND expires>?",
          digest(t),
          now(),
        )
      )[0]?.uid as string | undefined)
    : undefined;
}
export async function auth(req: Request, _res: Response, next: NextFunction) {
  const uid = await identity(req.headers.cookie);
  need(uid, 401, "Please sign in to continue.");
  req.uid = uid;
  next();
}
export async function grant(uid: string, pid: string, level = "read") {
  const m = (
    await db.all("SELECT role FROM members WHERE uid=? AND pid=?", uid, pid)
  )[0];
  need(m, 404, "Project not found.");
  need(
    level === "read" ||
      m.role === "owner" ||
      (level === "write" && m.role === "editor"),
    403,
    "Your role does not allow this action.",
  );
  return m.role as string;
}
export function cleanPath(p: string) {
  need(
    p.length <= 180 &&
      p
        .split("/")
        .every(
          (n) =>
            /^[a-zA-Z0-9_@-][a-zA-Z0-9_@. -]{0,60}$/.test(n) &&
            n === n.trim() &&
            !n.endsWith("."),
        ),
    400,
    "Use short relative paths with letters, numbers, spaces, dots or dashes.",
  );
  return p;
}
export function publicOrigin() {
  return process.env.APP_ORIGIN || "http://localhost:5173";
}
export function allowedOrigin(origin: string | undefined) {
  return (
    !origin ||
    origin === publicOrigin() ||
    (process.env.NODE_ENV !== "production" &&
      [
        "http://localhost:4173",
        "http://localhost:5173",
        "http://127.0.0.1:4173",
        "http://127.0.0.1:5173",
      ].includes(origin))
  );
}
