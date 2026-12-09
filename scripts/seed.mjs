import { randomBytes } from "node:crypto";
import { db, migrate, close } from "../packages/database/db.ts";
import { createProject } from "../apps/server/src/routes/projects.ts";
import { id, password, now } from "../apps/server/src/security.ts";
if (process.env.NODE_ENV === "production" || process.env.DATABASE_URL)
  throw Error("Seed supports local development SQLite only.");
await migrate();
const email = "demo@codetogether.example";
const old = await db.all("SELECT id FROM users WHERE email=?", email);
if (old.length) {
  console.log(
    "Demo account already exists. Use local password recovery if needed.",
  );
} else {
  const pass = randomBytes(18).toString("base64url"),
    uid = id();
  await db.run(
    "INSERT INTO users(id,email,name,hash,created) VALUES(?,?,?,?,?)",
    uid,
    email,
    "Demo Developer",
    await password(pass),
    now(),
  );
  await db.run("INSERT INTO verified_emails VALUES(?,?)", uid, now());
  const project = await createProject(
    uid,
    "Studio tour",
    "Local demonstration project",
    "Web studio",
  );
  await db.run(
    "INSERT INTO messages VALUES(?,?,?,?,?)",
    id(),
    project.room,
    uid,
    "Demo note: open index.html and choose Web preview.",
    now(),
  );
  await db.run(
    "INSERT INTO tasks VALUES(?,?,?,?,?)",
    id(),
    project.id,
    "Try a checkpoint",
    "To do",
    now(),
  );
  console.log(
    "Local demonstration account\nEmail: " +
      email +
      "\nGenerated password: " +
      pass,
  );
}
await close();
