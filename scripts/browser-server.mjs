import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
process.env.PORT = "4383";
process.env.APP_ORIGIN = "http://127.0.0.1:4383";
process.env.DATABASE_URL = "";
process.env.SQLITE_PATH = path.join(
  await mkdtemp(path.join(tmpdir(), "ct-browser-")),
  "db.sqlite",
);
process.env.NODE_ENV = "test";
process.env.OPENAI_API_KEY = "";
process.env.JUDGE0_URL = "";
if (process.env.CT_TEST_DEV === "1") {
  process.env.PORT = "4173";
  process.env.APP_ORIGIN = "http://localhost:5173";
  await import("./dev.mjs");
} else await import("../apps/server/src/main.ts");
