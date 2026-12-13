import { readFile } from "node:fs/promises";
import { pool } from "./db.mjs";

try {
  const sql = await readFile(new URL("../migrations/001_control_plane.sql", import.meta.url), "utf8");
  await pool.query(sql);
  console.log("Database migrations applied.");
} finally {
  await pool.end();
}
