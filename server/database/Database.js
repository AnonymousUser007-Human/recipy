import { getPool } from "./mysqlPool.js";

/**
 * Thin wrapper around the shared mysql2 pool (SQLite-compatible all/get/run API).
 */
class Database {
  async connect() {
    getPool();
  }

  async close() {
    // Pool is process-wide; do not end it per request.
  }

  async query(sql, params = []) {
    const [rows] = await getPool().execute(sql, params);
    return rows;
  }

  async all(sql, params = []) {
    return this.query(sql, params);
  }

  async get(sql, params = []) {
    const rows = await this.query(sql, params);
    return Array.isArray(rows) ? rows[0] ?? null : null;
  }

  async run(sql, params = []) {
    const [result] = await getPool().execute(sql, params);
    return {
      lastID: result.insertId ?? 0,
      insertId: result.insertId ?? 0,
      affectedRows: result.affectedRows,
      changedRows: result.changedRows,
    };
  }
}

export default Database;
