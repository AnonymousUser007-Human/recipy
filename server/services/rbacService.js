import BetterSqlite3 from "better-sqlite3";
import { DB_PATH } from "../database/rbacBootstrap.js";

function openDb() {
  return new BetterSqlite3(DB_PATH);
}

/** All permission slugs (for super_admin shortcut) */
export function getAllPermissionSlugs() {
  const db = openDb();
  try {
    return db.prepare(`SELECT slug FROM permissions ORDER BY id`).all().map((r) => r.slug);
  } finally {
    db.close();
  }
}

export function getUserRoleSlug(userId) {
  const db = openDb();
  try {
    const row = db
      .prepare(
        `SELECT r.slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`
      )
      .get(userId);
    return row?.slug ?? "user";
  } finally {
    db.close();
  }
}

/**
 * Effective permissions: role defaults + user_permissions overrides (grant/deny).
 * super_admin → all slugs.
 */
export function getEffectivePermissions(userId) {
  const db = openDb();
  try {
    const user = db
      .prepare(`SELECT u.role_id, r.slug as role_slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`)
      .get(userId);
    if (!user) return [];

    if (user.role_slug === "super_admin") {
      return getAllPermissionSlugs();
    }

    const fromRole = db
      .prepare(
        `SELECT p.slug FROM permissions p
         INNER JOIN role_permissions rp ON rp.permission_id = p.id
         WHERE rp.role_id = ?`
      )
      .all(user.role_id)
      .map((r) => r.slug);

    const set = new Set(fromRole);

    const overrides = db
      .prepare(
        `SELECT p.slug, up.granted FROM user_permissions up
         JOIN permissions p ON p.id = up.permission_id
         WHERE up.user_id = ?`
      )
      .all(userId);

    for (const o of overrides) {
      if (o.granted) set.add(o.slug);
      else set.delete(o.slug);
    }

    return [...set];
  } finally {
    db.close();
  }
}

export function userHasPermission(userId, permissionSlug) {
  return getEffectivePermissions(userId).includes(permissionSlug);
}
