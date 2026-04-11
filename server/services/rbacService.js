import { qAll, qGet } from "../database/mysqlPool.js";

/** All permission slugs (for super_admin shortcut) */
export async function getAllPermissionSlugs() {
  const rows = await qAll(`SELECT slug FROM permissions ORDER BY id`);
  return rows.map((r) => r.slug);
}

export async function getUserRoleSlug(userId) {
  const row = await qGet(
    `SELECT r.slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`,
    [userId]
  );
  return row?.slug ?? "user";
}

/**
 * Effective permissions: role defaults + user_permissions overrides (grant/deny).
 * super_admin → all slugs.
 */
export async function getEffectivePermissions(userId) {
  const user = await qGet(
    `SELECT u.role_id, r.slug AS role_slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`,
    [userId]
  );
  if (!user) return [];

  if (user.role_slug === "super_admin") {
    return getAllPermissionSlugs();
  }

  const fromRoleRows = await qAll(
    `SELECT p.slug FROM permissions p
     INNER JOIN role_permissions rp ON rp.permission_id = p.id
     WHERE rp.role_id = ?`,
    [user.role_id]
  );
  const set = new Set(fromRoleRows.map((r) => r.slug));

  const overrides = await qAll(
    `SELECT p.slug, up.granted FROM user_permissions up
     JOIN permissions p ON p.id = up.permission_id
     WHERE up.user_id = ?`,
    [userId]
  );

  for (const o of overrides) {
    if (o.granted) set.add(o.slug);
    else set.delete(o.slug);
  }

  return [...set];
}

export async function userHasPermission(userId, permissionSlug) {
  const perms = await getEffectivePermissions(userId);
  return perms.includes(permissionSlug);
}
