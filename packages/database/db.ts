import { DatabaseSync } from "node:sqlite";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import pg from "pg";
export type Param = string | number | null;
export type Row = Record<string, any>;
export type Store = {
  all: (sql: string, ...args: Param[]) => Promise<Row[]>;
  run: (sql: string, ...args: Param[]) => Promise<void>;
};
const schema = ["001_init.sql", "002_accounts.sql", "003_workspace.sql"]
  .map((f) => readFileSync(new URL(f, import.meta.url), "utf8"))
  .join("\n");
const pool = process.env.DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 8 })
  : null;
const file = process.env.SQLITE_PATH || "data/codetogether.db";
if (!pool) mkdirSync(dirname(file), { recursive: true });
const sqlite = pool ? null : new DatabaseSync(file);
if (sqlite)
  sqlite.exec(
    "PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;",
  );
function sqlpg(s: string) {
  let i = 0;
  return s.replace(/\?/g, () => "$" + ++i);
}
function make(client: pg.Pool | pg.PoolClient | null): Store {
  return {
    async all(s, ...a) {
      return client
        ? (await client.query(sqlpg(s), a)).rows
        : sqlite!.prepare(s).all(...a);
    },
    async run(s, ...a) {
      if (client) await client.query(sqlpg(s), a);
      else sqlite!.prepare(s).run(...a);
    },
  };
}
// All SQLite work shares one connection. Queue requests so nothing can enter another transaction.
let queue = Promise.resolve();
function lock<T>(fn: () => Promise<T>): Promise<T> {
  const p = queue.then(fn);
  queue = p.then(
    () => {},
    () => {},
  );
  return p;
}
const raw = make(pool);
export const db: Store = pool
  ? raw
  : {
      all: (...a) => lock(() => raw.all(...a)),
      run: (...a) => lock(() => raw.run(...a)),
    };
export async function tx<T>(fn: (s: Store) => Promise<T>) {
  if (pool) {
    const c = await pool.connect();
    try {
      await c.query("BEGIN");
      const x = await fn(make(c));
      await c.query("COMMIT");
      return x;
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    } finally {
      c.release();
    }
  }
  return lock(async () => {
    sqlite!.exec("BEGIN IMMEDIATE");
    try {
      const x = await fn(raw);
      sqlite!.exec("COMMIT");
      return x;
    } catch (e) {
      sqlite!.exec("ROLLBACK");
      throw e;
    }
  });
}
export async function migrate() {
  if (pool) await pool.query(schema);
  else sqlite!.exec(schema);
}
export async function close() {
  await pool?.end();
  sqlite?.close();
}
