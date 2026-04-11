import crypto from "crypto";
import BetterSqlite3 from "better-sqlite3";
import { DB_PATH } from "../database/rbacBootstrap.js";

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export function hashResetToken(raw) {
  return crypto.createHash("sha256").update(String(raw), "utf8").digest("hex");
}

export function createRawToken() {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * @returns {number | null} user id
 */
export function getUserIdByEmail(email) {
  const normalized = String(email).trim().toLowerCase();
  if (!normalized) return null;
  const db = new BetterSqlite3(DB_PATH);
  try {
    const row = db
      .prepare(`SELECT id FROM users WHERE LOWER(TRIM(email)) = ?`)
      .get(normalized);
    return row?.id ?? null;
  } finally {
    db.close();
  }
}

export function storeResetToken(userId, tokenHash, expiresAtMs) {
  const db = new BetterSqlite3(DB_PATH);
  try {
    db.prepare(`DELETE FROM password_reset_tokens WHERE user_id = ?`).run(userId);
    db.prepare(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?,?,?)`
    ).run(userId, tokenHash, expiresAtMs);
  } finally {
    db.close();
  }
}

/**
 * Validates token, deletes it (one-time), returns userId or null.
 * @returns {number | null}
 */
export function consumeResetToken(rawToken) {
  const hash = hashResetToken(rawToken);
  const db = new BetterSqlite3(DB_PATH);
  try {
    const row = db
      .prepare(
        `SELECT user_id, expires_at FROM password_reset_tokens WHERE token_hash = ?`
      )
      .get(hash);
    if (!row) return null;
    if (Date.now() > row.expires_at) {
      db.prepare(`DELETE FROM password_reset_tokens WHERE token_hash = ?`).run(hash);
      return null;
    }
    db.prepare(`DELETE FROM password_reset_tokens WHERE token_hash = ?`).run(hash);
    return row.user_id;
  } finally {
    db.close();
  }
}

export { TOKEN_TTL_MS };
