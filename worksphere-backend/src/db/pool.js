import pg from "pg";
import fs from "node:fs";
import path from "node:path";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || "postgres://pranavhariharan@localhost:5432/worksphere",
});

export async function migrate() {
  const files = fs.readdirSync("migrations").filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join("migrations", file), "utf8");
    await pool.query(sql);
  }
}
