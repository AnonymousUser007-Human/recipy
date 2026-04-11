/**
 * Export MySQL schema + data (mysqldump). Requires `mysqldump` on PATH.
 *
 * Usage:
 *   npm run dump-db
 *   npm run dump-db -- ./backups/my-dump.sql
 *
 * Connection: MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE, MYSQL_PORT (same as the app).
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ROOT = path.join(__dirname, "..");

const host = process.env.MYSQL_HOST || "localhost";
const user = process.env.MYSQL_USER || "root";
const password = process.env.MYSQL_PASSWORD ?? "";
const database = process.env.MYSQL_DATABASE || "recipy";
const port = String(process.env.MYSQL_PORT || "3306");

const outArg = process.argv[2];
const defaultOut = path.join(
  SERVER_ROOT,
  `mysql-dump-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.sql`
);
const outPath = path.resolve(outArg || defaultOut);

const args = [
  `-h${host}`,
  `-P${port}`,
  `-u${user}`,
  `--single-transaction`,
  `--routines`,
  `--triggers`,
  database,
];

if (password) {
  args.unshift(`-p${password}`);
}

try {
  const sql = execFileSync("mysqldump", args, {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, sql, "utf8");
  console.log(`Wrote ${outPath}`);
} catch (e) {
  console.error(
    "mysqldump failed. Install a MySQL client and ensure MYSQL_* env matches your server.\n",
    e.message
  );
  process.exit(1);
}
