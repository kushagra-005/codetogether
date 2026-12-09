import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { execute, sensitive } from "../apps/server/src/services/providers.ts";
test("Judge0 adapter submits bounded requests and decodes output from a local contract fixture", async () => {
  const posts = [];
  const prior = process.env.JUDGE0_URL;
  const priorToken = process.env.JUDGE0_TOKEN;
  delete process.env.JUDGE0_TOKEN;
  const server = createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (req.method === "POST") {
      let text = "";
      for await (const chunk of req) text += chunk;
      posts.push(JSON.parse(text));
      res.end(JSON.stringify({ token: "test-submission" }));
    } else {
      res.end(
        JSON.stringify({
          status: { id: 3, description: "Accepted" },
          stdout: Buffer.from("fixture output\n").toString("base64"),
          time: "0.1",
          memory: 12,
        }),
      );
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  process.env.JUDGE0_URL = "http://127.0.0.1:" + server.address().port;
  try {
    const r = await execute("python", 'print("example")', "input");
    assert.equal(r.stdout, "fixture output\n");
    assert.equal(posts[0].enable_network, false);
    assert.equal(posts[0].cpu_time_limit, 2);
    assert.equal(Buffer.from(posts[0].stdin, "base64").toString(), "input");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (prior) process.env.JUDGE0_URL = prior;
    else delete process.env.JUDGE0_URL;
    if (priorToken) process.env.JUDGE0_TOKEN = priorToken;
  }
});
test("AI context filtering excludes common credential files and key patterns", () => {
  for (const p of [
    ".env",
    ".env.local",
    "private.key",
    "config/credentials.json",
  ])
    assert.ok(sensitive(p, ""));
  assert.ok(!sensitive("src/main.cpp", "int main() {}"));
});
