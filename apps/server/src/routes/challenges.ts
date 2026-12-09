import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { db } from "../../../../packages/database/db.ts";
import { lang } from "../../../../packages/shared/templates.ts";
import { need, grant, auth, id, now } from "../security.ts";
import { readDoc } from "../services/documents.ts";
import { execute } from "../services/providers.ts";

const problems = [
  {
    id: "quiet-streak",
    name: "Quiet streak",
    difficulty: "Easy",
    tag: "Arrays",
    description:
      "A room records one integer per minute. Zero means nobody typed. Print the longest consecutive run of zeroes. The first line is the number of minutes (1–10000). The second line contains the integers.",
    cases: [
      ["7\n0 0 3 0 0 0 4", "3"],
      ["1\n9", "0"],
      ["4\n0 0 0 0", "4"],
      ["5\n2 0 0 0 0", "4"],
    ],
  },
  {
    id: "room-relay",
    name: "Room relay",
    difficulty: "Medium",
    tag: "Strings",
    description:
      "Each line is a developer name. Print names in the order of their last appearance, earliest last appearance first. The first line is the number of entries (1–10000). Names contain lowercase English letters.",
    cases: [
      ["5\nada\nlin\nada\nsam\nlin", "ada\nsam\nlin"],
      ["1\nguest", "guest"],
      ["3\na\na\na", "a"],
      ["4\na\nb\nc\na", "b\nc\na"],
    ],
  },
  {
    id: "review-queue",
    name: "Review queue",
    difficulty: "Easy",
    tag: "Queues",
    description:
      "Each +name adds a review to a queue. Each - removes the oldest review if present. Print the remaining names on separate lines, or EMPTY. The first line is the operation count (1–10000).",
    cases: [
      ["5\n+ana\n+li\n-\n+sam\n-", "sam"],
      ["2\n-\n-", "EMPTY"],
      ["3\n+a\n+b\n+c", "a\nb\nc"],
      ["4\n+a\n-\n-\n+b", "b"],
    ],
  },
];
export const normalizeOutput = (s: string) =>
  s.replaceAll("\r\n", "\n").trimEnd();
export const challenges = Router();
challenges.use(auth);
challenges.get("/challenges", async (req, res) => {
  const history = await db.all(
    "SELECT challenge,language,verdict,passed,total,created FROM submissions WHERE uid=? ORDER BY created DESC LIMIT 100",
    req.uid,
  );
  res.json({
    problems: problems.map(({ cases, ...publicFields }) => ({
      ...publicFields,
      example: cases[0],
    })),
    history,
  });
});
challenges.post(
  "/projects/:pid/challenges/:cid/submit",
  rateLimit({
    windowMs: 60000,
    limit: 3,
    keyGenerator: (r) => r.uid,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Submission limit reached. Try again in a minute." },
  }),
  async (req, res) => {
    const pid = String(req.params.pid),
      problem = problems.find((p) => p.id === req.params.cid);
    await grant(req.uid, pid, "write");
    need(problem, 404, "Challenge unavailable.");
    const fid = z.string().uuid().parse(req.body.fid);
    need(
      (await db.all("SELECT id FROM files WHERE pid=? AND id=?", pid, fid))
        .length,
      404,
      "File unavailable.",
    );
    const { doc, f } = await readDoc(db, fid),
      language = lang(f.path),
      code = doc.getText("code").toString();
    let passed = 0,
      verdict = "Accepted";
    for (const [input, expected] of problem.cases) {
      const r = await execute(language, code, input);
      if (r.status !== "Accepted") {
        verdict = r.status;
        break;
      }
      if (normalizeOutput(r.stdout) !== normalizeOutput(expected)) {
        verdict = "Wrong answer";
        break;
      }
      passed++;
    }
    const total = problem.cases.length;
    await db.run(
      "INSERT INTO submissions VALUES(?,?,?,?,?,?,?,?)",
      id(),
      req.uid,
      problem.id,
      language,
      verdict,
      passed,
      total,
      now(),
    );
    res.json({ verdict, passed, total });
  },
);
