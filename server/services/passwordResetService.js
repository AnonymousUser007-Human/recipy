import crypto from "crypto";
import { qAll, qGet, qRun } from "../database/mysqlPool.js";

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
export async function getUserIdByEmail(email) {
  const normalized = String(email).trim().toLowerCase();
  if (!normalized) return null;
  const row = await qGet(`SELECT id FROM users WHERE LOWER(TRIM(email)) = ?`, [normalized]);
  return row?.id ?? null;
}

export async function storeResetToken(userId, tokenHash, expiresAtMs) {
  await qRun(`DELETE FROM password_reset_tokens WHERE user_id = ?`, [userId]);
  await qRun(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?,?,?)`,
    [userId, tokenHash, expiresAtMs]
  );
}

/**
 * Validates token, deletes it (one-time), returns userId or null.
 * @returns {Promise<number | null>}
 */
export async function consumeResetToken(rawToken) {
  const hash = hashResetToken(rawToken);
  const row = await qGet(
    `SELECT user_id, expires_at FROM password_reset_tokens WHERE token_hash = ?`,
    [hash]
  );
  if (!row) return null;
  if (Date.now() > Number(row.expires_at)) {
    await qRun(`DELETE FROM password_reset_tokens WHERE token_hash = ?`, [hash]);
    return null;
  }
  await qRun(`DELETE FROM password_reset_tokens WHERE token_hash = ?`, [hash]);
  return row.user_id;
}

export { TOKEN_TTL_MS };
