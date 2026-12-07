import pg from "pg";
import fs from "node:fs";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || "postgres://pranavhariharan@localhost:5432/worksphere",
});

export async function migrate() {
  const sql = fs.readFileSync("migrations/001_schema.sql", "utf8");
  await pool.query(sql);
}
