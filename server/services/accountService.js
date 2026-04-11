import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getPool, qAll } from "../database/mysqlPool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMG_DIR = path.join(__dirname, "..", "img");

function quoteIdent(name) {
  return "`" + String(name).replace(/`/g, "``") + "`";
}

/** Columns declared as FK to users(id). */
async function foreignKeyColumnsReferencingUsers() {
  const rows = await qAll(
    `SELECT TABLE_NAME AS tbl, COLUMN_NAME AS col
     FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = DATABASE()
       AND REFERENCED_TABLE_NAME = 'users'
       AND REFERENCED_COLUMN_NAME = 'id'`
  );
  const refs = [];
  const seen = new Set();
  for (const r of rows) {
    const key = `${r.tbl}\0${r.col}`;
    if (seen.has(key)) continue;
    seen.add(key);
    refs.push({ table: r.tbl, column: r.col });
  }
  return refs;
}

async function looseUserIdColumns(existingRefs) {
  const seen = new Set(existingRefs.map((r) => `${r.table}\0${r.column}`));
  const extra = [];
  const rows = await qAll(
    `SELECT TABLE_NAME AS tbl, COLUMN_NAME AS col
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME != 'users'
       AND COLUMN_NAME IN ('user_id', 'userId')`
  );
  for (const r of rows) {
    const key = `${r.tbl}\0${r.col}`;
    if (seen.has(key)) continue;
    seen.add(key);
    extra.push({ table: r.tbl, column: r.col });
  }
  return extra;
}

function safeUnlinkRecipeImage(imageFileName) {
  if (!imageFileName || typeof imageFileName !== "string") return;
  const base = path.basename(imageFileName);
  if (!base || base.includes("..") || base.includes("/") || base.includes("\\")) return;
  const full = path.join(IMG_DIR, base);
  try {
    fs.unlinkSync(full);
  } catch (e) {
    if (e.code !== "ENOENT") console.warn("[account purge] image unlink:", e.message);
  }
}

/**
 * Removes every row linked to this user: authored recipes (full subtree + image files),
 * all FK children of those recipes, likes and any other column pointing at users(id),
 * then the user row.
 */
export async function purgeUserAccount(userId) {
  const id = Number(userId);
  if (!Number.isFinite(id)) {
    throw new Error("Invalid user id");
  }

  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.execute("SET FOREIGN_KEY_CHECKS = 0");
    await conn.beginTransaction();

    const [recipeRows] = await conn.execute(
      `SELECT id, image_url FROM recipes WHERE userId = ?`,
      [id]
    );

    for (const row of recipeRows) {
      const rid = row.id;
      safeUnlinkRecipeImage(row.image_url);
      await conn.execute(`DELETE FROM ingredients WHERE recipe_id = ?`, [rid]);
      await conn.execute(`DELETE FROM instructions WHERE recipe_id = ?`, [rid]);
      await conn.execute(`DELETE FROM recipe_tags WHERE recipe_id = ?`, [rid]);
      await conn.execute(`DELETE FROM likes WHERE recipe_id = ?`, [rid]);
      await conn.execute(`DELETE FROM recipes WHERE id = ?`, [rid]);
    }

    const fkRefs = await foreignKeyColumnsReferencingUsers();
    const looseRefs = await looseUserIdColumns(fkRefs);
    const userRefs = [...fkRefs, ...looseRefs];

    for (const { table, column } of userRefs) {
      if (table === "users") continue;
      try {
        await conn.execute(
          `DELETE FROM ${quoteIdent(table)} WHERE ${quoteIdent(column)} = ?`,
          [id]
        );
      } catch (e) {
        console.warn(
          `[account purge] DELETE FROM ${table} WHERE ${column}=? failed:`,
          e.message
        );
      }
    }

    await conn.execute(`DELETE FROM users WHERE id = ?`, [id]);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    try {
      await conn.execute("SET FOREIGN_KEY_CHECKS = 1");
    } catch {
      /* ignore */
    }
    conn.release();
  }
}
