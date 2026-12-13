import pg from "pg";
import { readFile } from "node:fs/promises";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSL === "disable" ? false : { rejectUnauthorized: false } });
try { await pool.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8")); console.log("Database schema is current."); }
finally { await pool.end(); }
