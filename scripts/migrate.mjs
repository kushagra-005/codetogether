import { migrate, close } from "../packages/database/db.ts";
await migrate();
await close();
console.log("Database ready.");
