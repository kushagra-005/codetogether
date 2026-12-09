import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { db } from "../../../../packages/database/db.ts";
import { grant, need, auth, id, now, cleanPath } from "../security.ts";
import { readDoc } from "../services/documents.ts";
import {
  execute,
  assist,
  sensitive,
  github,
  ghSlug,
} from "../services/providers.ts";
import { lang } from "../../../../packages/shared/templates.ts";
import { createProject } from "./projects.ts";
export const integrations = Router();
integrations.use(auth);
const limit = (n: number) =>
  rateLimit({
    windowMs: 60000,
    limit: n,
    keyGenerator: (req) => req.uid,
    legacyHeaders: false,
    standardHeaders: "draft-7",
    message: { error: "Usage limit reached. Try again in one minute." },
  });
integrations.get("/capabilities", (_req, res) =>
  res.json({
    ai: !!process.env.OPENAI_API_KEY,
    execution: !!process.env.JUDGE0_URL,
    github: "public-read-only",
  }),
);
integrations.post("/projects/:pid/run", limit(12), async (req, res) => {
  const p = String(req.params.pid);
  await grant(req.uid, p, "write");
  const b = z
    .object({ fid: z.string().uuid(), input: z.string().max(8000).default("") })
    .parse(req.body);
  const { doc, f } = await ownFile(p, b.fid);
  const result = await execute(
    lang(f.path),
    doc.getText("code").toString(),
    b.input,
  );
  await db.run(
    "INSERT INTO runs VALUES(?,?,?,?,?)",
    id(),
    p,
    req.uid,
    JSON.stringify(result),
    now(),
  );
  res.json(result);
});
integrations.get("/projects/:pid/runs", async (req, res) => {
  await grant(req.uid, req.params.pid);
  res.json(
    (
      await db.all(
        "SELECT result,created FROM runs WHERE pid=? AND uid=? ORDER BY created DESC LIMIT 20",
        req.params.pid,
        req.uid,
      )
    ).map((r) => ({ ...JSON.parse(r.result), created: r.created })),
  );
});
async function ownFile(pid: string, fid: string) {
  need(
    (await db.all("SELECT id FROM files WHERE id=? AND pid=?", fid, pid))
      .length,
    404,
    "File unavailable.",
  );
  return readDoc(db, fid);
}
integrations.post("/projects/:pid/assist", limit(8), async (req, res) => {
  const pid = String(req.params.pid);
  await grant(req.uid, pid);
  const b = z
    .object({
      question: z.string().trim().min(2).max(3000),
      files: z.array(z.string().uuid()).max(3).default([]),
    })
    .parse(req.body);
  need(!sensitive("", b.question), 400, "Remove credentials before sending.");
  let context = "";
  for (const fid of b.files) {
    const { doc, f } = await ownFile(pid, fid);
    const code = doc.getText("code").toString();
    need(
      !sensitive(f.path, code),
      400,
      "A selected file may contain secrets. Remove it from context.",
    );
    context += "\nFile " + f.path + "\n" + code;
  }
  need(context.length <= 32000, 413, "Select fewer or smaller files.");
  res.json({ suggestion: await assist(b.question, context) });
});
const repo = z.object({
  owner: ghSlug,
  repo: ghSlug,
  branch: z.string().min(1).max(100).default("HEAD"),
});
integrations.post("/github/browse", limit(15), async (req, res) => {
  const b = repo.parse(req.body);
  const base = "repos/" + b.owner + "/" + b.repo;
  const d = await github(
    base + "/git/trees/" + encodeURIComponent(b.branch) + "?recursive=1",
  );
  const files = d.tree
    .filter(
      (f: any) =>
        f.type === "blob" &&
        f.size <= 100000 &&
        /\.(?:js|jsx|ts|tsx|cpp|c|java|py|json|css|html|md|go|rs|sql|txt)$/i.test(
          f.path,
        ) &&
        !sensitive(f.path, ""),
    )
    .slice(0, 200)
    .map((f: any) => ({ path: f.path, size: f.size }));
  res.json({ files, revision: d.sha });
});
integrations.post("/github/import", limit(4), async (req, res) => {
  const b = repo
    .extend({ paths: z.array(z.string().max(180)).min(1).max(12) })
    .parse(req.body);
  const files: Record<string, string> = {};
  for (const path of b.paths) {
    cleanPath(path);
    need(!sensitive(path, ""), 400, "Sensitive files are excluded.");
    const d = await github(
      "repos/" +
        b.owner +
        "/" +
        b.repo +
        "/contents/" +
        path.split("/").map(encodeURIComponent).join("/") +
        "?ref=" +
        encodeURIComponent(b.branch),
    );
    need(
      d.type === "file" && d.size <= 100000 && d.encoding === "base64",
      400,
      "Only small text files are supported.",
    );
    const body = Buffer.from(d.content, "base64").toString("utf8");
    need(
      !body.includes("\0") && !sensitive(path, body),
      400,
      "Binary or sensitive file excluded.",
    );
    files[path] = body;
  }
  res
    .status(201)
    .json(
      await createProject(
        req.uid,
        b.repo,
        "Imported from " + b.owner + "/" + b.repo,
        "GitHub",
        files,
      ),
    );
});
