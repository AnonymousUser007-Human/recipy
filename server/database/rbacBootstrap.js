import BetterSqlite3 from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = path.join(__dirname, "..", "database.db");

/**
 * Creates RBAC tables, seeds roles/permissions, migrates users.role_id,
 * promotes a super_admin if none exists (first user).
 */
export function runRbacBootstrap() {
  const db = new BetterSqlite3(DB_PATH);
  try {
    db.pragma("journal_mode = WAL");

    db.exec(`
      CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS permissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        description TEXT,
        resource TEXT
      );

      CREATE TABLE IF NOT EXISTS role_permissions (
        role_id INTEGER NOT NULL,
        permission_id INTEGER NOT NULL,
        PRIMARY KEY (role_id, permission_id),
        FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
        FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS user_permissions (
        user_id INTEGER NOT NULL,
        permission_id INTEGER NOT NULL,
        granted INTEGER NOT NULL DEFAULT 1,
        PRIMARY KEY (user_id, permission_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_hash ON password_reset_tokens(token_hash);
    `);

    try {
      /* SQLite rejects REFERENCES + non-NULL DEFAULT on ADD COLUMN; default via UPDATE below */
      db.exec(
        `ALTER TABLE users ADD COLUMN role_id INTEGER REFERENCES roles(id)`
      );
    } catch (e) {
      if (!String(e.message).includes("duplicate column")) throw e;
    }

    const insertRole = db.prepare(
      `INSERT OR IGNORE INTO roles (id, slug, name) VALUES (?, ?, ?)`
    );
    insertRole.run(1, "user", "User");
    insertRole.run(2, "moderator", "Moderator");
    insertRole.run(3, "admin", "Admin");
    insertRole.run(4, "super_admin", "Super Admin");

    const perms = [
      ["admin.dashboard", "Access admin dashboard", "admin"],
      ["admin.users.view", "List users", "users"],
      ["admin.users.edit", "Edit users", "users"],
      ["admin.users.delete", "Delete users", "users"],
      ["admin.rbac.manage", "Manage roles and per-user permissions", "rbac"],
    ];
    const insPerm = db.prepare(
      `INSERT OR IGNORE INTO permissions (id, slug, description, resource) VALUES (?,?,?,?)`
    );
    perms.forEach((p, i) => insPerm.run(i + 1, p[0], p[1], p[2]));

    const link = db.prepare(
      `INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?,?)`
    );
    const rolePermMatrix = {
      2: [1],
      3: [1, 2, 3],
      4: [1, 2, 3, 4, 5],
    };
    for (const [rid, pids] of Object.entries(rolePermMatrix)) {
      for (const pid of pids) {
        link.run(Number(rid), pid);
      }
    }

    db.prepare(`UPDATE users SET role_id = 1 WHERE role_id IS NULL`).run();

    const superCount = db
      .prepare(
        `SELECT COUNT(*) as c FROM users u JOIN roles r ON u.role_id = r.id WHERE r.slug = 'super_admin'`
      )
      .get();
    if (superCount.c === 0) {
      const first = db
        .prepare(`SELECT id FROM users ORDER BY id ASC LIMIT 1`)
        .get();
      if (first) {
        db.prepare(`UPDATE users SET role_id = 4 WHERE id = ?`).run(first.id);
        console.log(
          `[RBAC] Promoted user id=${first.id} to super_admin (no super_admin existed).`
        );
      }
    }

    console.log("[RBAC] Bootstrap OK.");
  } finally {
    db.close();
  }
}
