import { Router, type Response } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { createHash } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import {
  id,
  token,
  digest,
  now,
  password,
  verify,
  need,
  auth,
  publicOrigin,
} from "../security.ts";
import { db, tx } from "../../../../packages/database/db.ts";
import { remote } from "../services/providers.ts";
export const flows = Router();
const sensitive = rateLimit({
  windowMs: 600000,
  limit: 20,
  legacyHeaders: false,
  standardHeaders: "draft-7",
  message: { error: "Too many requests. Try again later." },
});
const mailReady = () =>
  !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM) ||
  process.env.NODE_ENV !== "production";
const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
export async function session(res: Response, uid: string) {
  const value = token();
  await db.run(
    "INSERT INTO sessions VALUES(?,?,?)",
    digest(value),
    uid,
    now() + 604800000,
  );
  res.cookie("ct_session", value, { ...cookieOpts, maxAge: 604800000 });
}
const supported = (p: string) =>
  ["google", "github"].includes(p) &&
  !!process.env[p.toUpperCase() + "_CLIENT_ID"] &&
  !!process.env[p.toUpperCase() + "_CLIENT_SECRET"];
flows.get("/options", (_r, res) =>
  res.json({
    google: supported("google"),
    github: supported("github"),
    mail: mailReady(),
    requireVerification: process.env.REQUIRE_VERIFIED_EMAIL === "true",
  }),
);
async function sendLink(email: string, url: string, kind: string) {
  if (process.env.RESEND_API_KEY && process.env.MAIL_FROM) {
    await remote("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM,
        to: [email],
        subject:
          kind === "reset"
            ? "Reset your CodeTogether password"
            : "Verify your CodeTogether email",
        text:
          "Open this one-time link to continue. It expires in 30 minutes.\n" +
          url,
      }),
    });
    return;
  }
  need(
    process.env.NODE_ENV !== "production",
    503,
    "Email delivery is unavailable.",
  );
  const folder = process.env.DEV_MAIL_DIR || "data";
  await mkdir(folder, { recursive: true, mode: 0o700 });
  await appendFile(
    folder + "/dev-mailbox.log",
    JSON.stringify({ email, kind, url }) + "\n",
    { mode: 0o600 },
  );
}
flows.post("/mail/:kind", sensitive, async (req, res) => {
  const kind = z.enum(["verify", "reset"]).parse(req.params.kind);
  const email = z
    .string()
    .trim()
    .email()
    .max(254)
    .parse(req.body.email)
    .toLowerCase();
  need(mailReady(), 503, "Email provider is unavailable.");
  const u = (await db.all("SELECT id FROM users WHERE email=?", email))[0];
  if (u) {
    const t = token();
    await db.run(
      "INSERT INTO account_tokens VALUES(?,?,?,?)",
      digest(t),
      u.id,
      kind,
      now() + 1800000,
    );
    try {
      await sendLink(
        email,
        publicOrigin() + "/account/" + kind + "#" + t,
        kind,
      );
    } catch {
      console.error("Account email delivery failed");
    }
  }
  res.json({
    message:
      "If an account matches, check your email. Local development uses data/dev-mailbox.log when no email provider is set.",
  });
});
flows.post("/confirm/:kind", sensitive, async (req, res) => {
  const kind = z.enum(["verify", "reset"]).parse(req.params.kind),
    t = z.string().min(40).max(80).parse(req.body.token);
  const hash =
    kind === "reset"
      ? await password(z.string().min(10).max(128).parse(req.body.password))
      : null;
  await tx(async (s) => {
    const u = (
      await s.all(
        "DELETE FROM account_tokens WHERE token=? AND kind=? AND expires>? RETURNING uid",
        digest(t),
        kind,
        now(),
      )
    )[0];
    need(u, 400, "This link has expired or was already used.");
    if (hash) {
      await s.run("UPDATE users SET hash=? WHERE id=?", hash, u.uid);
      await s.run("DELETE FROM sessions WHERE uid=?", u.uid);
      await s.run(
        "DELETE FROM account_tokens WHERE uid=? AND kind=?",
        u.uid,
        "reset",
      );
    } else
      await s.run(
        "INSERT INTO verified_emails VALUES(?,?) ON CONFLICT DO NOTHING",
        u.uid,
        now(),
      );
  });
  res.json({ ok: true });
});
flows.post("/change-password", auth, sensitive, async (req, res) => {
  const b = z
    .object({
      current: z.string().max(128),
      password: z.string().min(10).max(128),
    })
    .parse(req.body);
  const u = (await db.all("SELECT hash FROM users WHERE id=?", req.uid))[0];
  need(await verify(b.current, u.hash), 403, "Current password incorrect.");
  const hash = await password(b.password);
  await tx(async (s) => {
    await s.run("UPDATE users SET hash=? WHERE id=?", hash, req.uid);
    await s.run("DELETE FROM sessions WHERE uid=?", req.uid);
  });
  await session(res, req.uid);
  res.json({ ok: true });
});
flows.get("/oauth/:provider", sensitive, async (req, res) => {
  const p = z.enum(["google", "github"]).parse(req.params.provider);
  need(supported(p), 503, "Configure this OAuth provider first.");
  const state = token(),
    verifier = token(),
    challenge = createHash("sha256").update(verifier).digest("base64url");
  await db.run(
    "INSERT INTO oauth_states VALUES(?,?,?,?)",
    digest(state),
    p,
    verifier,
    now() + 600000,
  );
  res.cookie("ct_oauth", state, { ...cookieOpts, maxAge: 600000 });
  const q = new URLSearchParams({
    client_id: process.env[p.toUpperCase() + "_CLIENT_ID"]!,
    redirect_uri: publicOrigin() + "/api/v1/auth/oauth/" + p + "/callback",
    response_type: "code",
    scope: p === "github" ? "read:user user:email" : "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  res.redirect(
    (p === "github"
      ? "https://github.com/login/oauth/authorize"
      : "https://accounts.google.com/o/oauth2/v2/auth") +
      "?" +
      q,
  );
});
flows.get("/oauth/:provider/callback", sensitive, async (req, res) => {
  const p = z.enum(["google", "github"]).parse(req.params.provider);
  need(supported(p), 503, "OAuth unavailable.");
  const state = z.string().max(100).parse(req.query.state),
    code = z.string().max(2048).parse(req.query.code);
  need(
    state === req.headers.cookie?.match(/(?:^|;\s*)ct_oauth=([\w-]+)/)?.[1],
    400,
    "Sign-in state mismatch.",
  );
  const st = (
    await db.all(
      "DELETE FROM oauth_states WHERE state=? AND provider=? AND expires>? RETURNING verifier",
      digest(state),
      p,
      now(),
    )
  )[0];
  need(st, 400, "Sign-in request expired.");
  res.clearCookie("ct_oauth", cookieOpts);
  const body = new URLSearchParams({
    client_id: process.env[p.toUpperCase() + "_CLIENT_ID"]!,
    client_secret: process.env[p.toUpperCase() + "_CLIENT_SECRET"]!,
    redirect_uri: publicOrigin() + "/api/v1/auth/oauth/" + p + "/callback",
    code,
    code_verifier: st.verifier,
    grant_type: "authorization_code",
  });
  const t = (await (
    await remote(
      p === "github"
        ? "https://github.com/login/oauth/access_token"
        : "https://oauth2.googleapis.com/token",
      { method: "POST", headers: { Accept: "application/json" }, body },
    )
  ).json()) as any;
  need(t.access_token, 403, "Provider rejected sign-in.");
  const headers = {
    Authorization: "Bearer " + t.access_token,
    "User-Agent": "CodeTogether",
  };
  const profile = (await (
    await remote(
      p === "github"
        ? "https://api.github.com/user"
        : "https://openidconnect.googleapis.com/v1/userinfo",
      { headers },
    )
  ).json()) as any;
  let email = profile.email;
  if (p === "github") {
    const emails = (await (
      await remote("https://api.github.com/user/emails", { headers })
    ).json()) as any[];
    email = emails.find((x) => x.primary && x.verified)?.email;
  } else
    need(
      profile.email_verified === true,
      403,
      "Email must be verified by your provider.",
    );
  need(
    typeof email === "string" && email.length <= 254,
    403,
    "Provider did not supply a verified email.",
  );
  const subject = String(p === "github" ? profile.id : profile.sub);
  need(subject && subject !== "undefined", 403, "Provider identity missing.");
  const hash = await password(token());
  const uid = await tx(async (s) => {
    const old = (
      await s.all(
        "SELECT uid FROM external_identities WHERE provider=? AND subject=?",
        p,
        subject,
      )
    )[0];
    if (old) return old.uid;
    need(
      !(await s.all("SELECT id FROM users WHERE email=?", email.toLowerCase()))
        .length,
      409,
      "An account already uses this email. Use its existing sign-in method.",
    );
    const uid = id();
    await s.run(
      "INSERT INTO users(id,email,name,hash,created) VALUES(?,?,?,?,?)",
      uid,
      email.toLowerCase(),
      String(profile.name || profile.login || "Developer").slice(0, 45),
      hash,
      now(),
    );
    await s.run(
      "INSERT INTO external_identities VALUES(?,?,?)",
      p,
      subject,
      uid,
    );
    await s.run("INSERT INTO verified_emails VALUES(?,?)", uid, now());
    return uid;
  });
  await session(res, uid);
  res.redirect("/dashboard");
});
