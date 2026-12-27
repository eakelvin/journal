import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const sqlFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../sql/001_init.sql");

function migrationUrl(): string {
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL_UNPOOLED is not set. Run neon env pull in the api folder.");
  }
  return url.replace("sslmode=require", "sslmode=verify-full");
}

const client = new pg.Client({ connectionString: migrationUrl() });
await client.connect();

try {
  const sql = await readFile(sqlFile, "utf8");
  await client.query(sql);
  console.log("Applied sql/001_init.sql");
} finally {
  await client.end();
}
