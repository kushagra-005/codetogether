import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = new URL("../", import.meta.url);
const children = [
  ["--watch", "--env-file-if-exists=.env", "apps/server/src/main.ts"],
  [
    fileURLToPath(new URL("node_modules/vite/bin/vite.js", root)),
    "--config",
    "apps/web/vite.config.ts",
  ],
].map((a) => spawn(process.execPath, a, { stdio: "inherit", cwd: root }));
let closing = false;
function stop(code = 0) {
  if (closing) return;
  closing = true;
  children.forEach((p) => p.kill());
  process.exitCode = code;
}
for (const c of children) c.on("exit", (code) => stop(code || 0));
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
