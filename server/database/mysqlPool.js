import mysql from "mysql2/promise";

let pool = null;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST || "localhost",
      user: process.env.MYSQL_USER || "root",
      password: process.env.MYSQL_PASSWORD ?? "",
      database: process.env.MYSQL_DATABASE || "recipy",
      port: Number(process.env.MYSQL_PORT) || 3306,
      waitForConnections: true,
      connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT) || 10,
      namedPlaceholders: false,
    });
  }
  return pool;
}

export async function qAll(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

export async function qGet(sql, params = []) {
  const rows = await qAll(sql, params);
  return Array.isArray(rows) ? rows[0] ?? null : null;
}

export async function qRun(sql, params = []) {
  const [result] = await getPool().execute(sql, params);
  return {
    lastID: result.insertId ?? 0,
    insertId: result.insertId ?? 0,
    affectedRows: result.affectedRows,
    changedRows: result.changedRows,
  };
}

/** For tests or graceful shutdown */
export async function endPool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
