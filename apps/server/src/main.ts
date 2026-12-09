import express from "express";
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { Server } from "socket.io";
import { ZodError } from "zod";
import { migrate } from "../../../packages/database/db.ts";
import { workspace } from "./routes/workspace.ts";
import { challenges } from "./routes/challenges.ts";
import { flows } from "./routes/account-flows.ts";
import { accounts } from "./routes/auth.ts";
import { projectRoutes } from "./routes/projects.ts";
import { integrations } from "./routes/integrations.ts";
import { sockets } from "./sockets.ts";
import { id, allowedOrigin, identity, Fault } from "./security.ts";
await migrate();
if (
  process.env.NODE_ENV === "production" &&
  !process.env.APP_ORIGIN?.startsWith("https://")
)
  throw Error("Production requires an HTTPS APP_ORIGIN.");
const app = express(),
  http = createServer(app),
  io = new Server(http, {
    maxHttpBufferSize: 300000,
    allowRequest: (r, cb) => cb(null, allowedOrigin(r.headers.origin)),
  });
io.use(async (s, next) => {
  try {
    if (await identity(s.handshake.headers.cookie)) next();
    else next(Error("Sign in required."));
  } catch {
    next(Error("Unable to verify session."));
  }
});
sockets(io);
const timer = setInterval(async () => {
  for (const s of io.sockets.sockets.values()) {
    try {
      if (!(await identity(s.handshake.headers.cookie))) s.disconnect(true);
    } catch {
      s.disconnect(true);
    }
  }
}, 15000);
timer.unref();
app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "script-src": ["'self'"],
        "worker-src": ["'self'", "blob:"],
        "frame-src": ["'self'", "blob:"],
        "style-src": ["'self'", "'unsafe-inline'"],
        "img-src": ["'self'", "data:", "blob:"],
        "upgrade-insecure-requests":
          process.env.NODE_ENV === "production" ? [] : null,
      },
    },
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
  }),
);
app.use("/api", (req, res, next) => {
  res.set("X-Request-ID", id()).set("Cache-Control", "no-store");
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    (!allowedOrigin(req.headers.origin) ||
      req.headers["sec-fetch-site"] === "cross-site" ||
      (!req.is("application/json") && req.method !== "DELETE"))
  )
    return res.status(403).json({ error: "Use a same-origin JSON request." });
  next();
});
app.use(express.json({ limit: "320kb" }));
app.use(
  "/api",
  rateLimit({
    limit: 600,
    windowMs: 60000,
    legacyHeaders: false,
    standardHeaders: "draft-7",
    message: { error: "Request limit reached." },
  }),
);
app.get("/api/v1/health", (_r, res) => res.json({ ok: true }));
app.get("/api/v1/preview-frame", (_req, res) => {
  res
    .set(
      "Content-Security-Policy",
      "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'",
    )
    .type("html")
    .send(
      `<!doctype html><meta charset=utf-8><script>addEventListener('message',function load(e){if(e.source!==parent||typeof e.data?.html!=='string')return;removeEventListener('message',load);document.open();document.write(e.data.html);document.close()})</script>`,
    );
});
app.use("/api/v1/auth", flows, accounts);
app.use("/api/v1", projectRoutes(io));
app.use("/api/v1", integrations);
app.use("/api/v1", challenges);
app.use("/api/v1", workspace(io));
app.use("/api", (_r, res) =>
  res.status(404).json({ error: "API route not found." }),
);
const dist = fileURLToPath(new URL("../../web/dist/", import.meta.url));
if (existsSync(dist + "index.html")) {
  app.use(express.static(dist));
  app.get("/{*path}", (_req, res) => res.sendFile(dist + "index.html"));
}
app.use(
  (
    e: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    if (e instanceof ZodError)
      return res
        .status(400)
        .json({
          error: e.issues
            .map((i) => i.path.join(".") + " " + i.message)
            .join(". "),
        });
    if (e instanceof Fault)
      return res.status(e.status).json({ error: e.message });
    if (e.status === 413 || e.status === 400)
      return res.status(e.status).json({ error: "Invalid request body." });
    console.error("Request failed", e.name, e.code || "");
    res.status(500).json({ error: "Unexpected server error." });
  },
);
http.listen(
  Number(process.env.PORT || 4173),
  process.env.HOST || "127.0.0.1",
  () =>
    console.log("CodeTogether listening on port " + (process.env.PORT || 4173)),
);
