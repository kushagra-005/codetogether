import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { db, tx } from "../../../../packages/database/db.ts";
import {
  id,
  now,
  token,
  digest,
  password,
  verify,
  need,
  auth,
} from "../security.ts";
export const accounts = Router();
const credentials = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((x) => x.toLowerCase()),
  password: z.string().min(10).max(128),
});
const limiter = rateLimit({
  windowMs: 600_000,
  limit: 35,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
});
const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
accounts.post("/register", limiter, async (req, res) => {
  const {
    email,
    password: p,
    name,
  } = credentials
    .extend({ name: z.string().trim().min(2).max(45) })
    .parse(req.body);
  const uid = id(),
    hash = await password(p);
  await tx(async (s) => {
    need(
      !(await s.all("SELECT id FROM users WHERE email=?", email)).length,
      409,
      "This email is already registered.",
    );
    await s.run(
      "INSERT INTO users(id,name,email,hash,created) VALUES(?,?,?,?,?)",
      uid,
      name,
      email,
      hash,
      now(),
    );
  });
  res.status(201).json({ ok: true });
});
accounts.post("/login", limiter, async (req, res) => {
  const { email, password: p } = credentials.parse(req.body);
  const u = (await db.all("SELECT * FROM users WHERE email=?", email))[0];
  const match = await verify(p, u?.hash || "unregistered:" + "00".repeat(64));
  need(u && match, 401, "Email or password is incorrect.");
  if (process.env.REQUIRE_VERIFIED_EMAIL === "true")
    need(
      (await db.all("SELECT uid FROM verified_emails WHERE uid=?", u.id))
        .length,
      403,
      "Verify your email before signing in. Use the verification link below.",
    );
  const t = token();
  await db.run(
    "INSERT INTO sessions VALUES(?,?,?)",
    digest(t),
    u.id,
    now() + 604800000,
  );
  res
    .cookie("ct_session", t, { ...cookieOpts, maxAge: 604800000 })
    .json({
      id: u.id,
      name: u.name,
      email: u.email,
      prefs: JSON.parse(u.prefs),
    });
});
accounts.use(auth);
accounts.get("/me", async (req, res) => {
  const u = (
    await db.all("SELECT id,name,email,prefs FROM users WHERE id=?", req.uid)
  )[0];
  res.json({ ...u, prefs: JSON.parse(u.prefs) });
});
accounts.patch("/me", async (req, res) => {
  const { name, prefs } = z
    .object({
      name: z.string().trim().min(2).max(45),
      prefs: z.object({
        theme: z.enum(["light", "dark"]),
        font: z.number().int().min(11).max(24),
        wrap: z.boolean(),
        level: z.string().max(40),
        goal: z.string().max(120),
      }),
    })
    .parse(req.body);
  await db.run(
    "UPDATE users SET name=?,prefs=? WHERE id=?",
    name,
    JSON.stringify(prefs),
    req.uid,
  );
  res.json({ ok: true });
});
accounts.post("/logout", async (req, res) => {
  await db.run(
    "DELETE FROM sessions WHERE token=?",
    digest(req.headers.cookie?.match(/ct_session=([\w-]+)/)?.[1] || ""),
  );
  res.clearCookie("ct_session", cookieOpts).json({ ok: true });
});
