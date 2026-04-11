import {
  authenticateJwt,
  attachRbac,
  requirePermission,
  requireAnyPermission,
} from "../middleware/authMiddleware.js";
import { getEffectivePermissions } from "../services/rbacService.js";
import { getPool, qAll, qGet, qRun } from "../database/mysqlPool.js";

const auth = [authenticateJwt, attachRbac];

export function registerAdminRoutes(app) {
  app.get("/api/admin/me", ...auth, (req, res) => {
    res.json({
      id: req.userId,
      role: req.userRole,
      permissions: req.userPermissions,
    });
  });

  app.get(
    "/api/admin/stats",
    ...auth,
    requirePermission("admin.dashboard"),
    async (req, res) => {
      try {
        const recipesRow = await qGet(`SELECT COUNT(*) AS c FROM recipes`);
        const recipes = Number(recipesRow?.c ?? 0);
        const canSeeUsers =
          req.userRole === "super_admin" || req.userPermissions?.includes("admin.users.view");
        const payload = { recipes };
        if (canSeeUsers) {
          const usersRow = await qGet(`SELECT COUNT(*) AS c FROM users`);
          res.json({ ...payload, users: Number(usersRow?.c ?? 0) });
        } else {
          res.json(payload);
        }
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to load stats" });
      }
    }
  );

  app.get(
    "/api/admin/users",
    ...auth,
    requirePermission("admin.users.view"),
    async (req, res) => {
      try {
        const rows = await qAll(
          `SELECT u.id, u.username, u.email, u.role_id, r.slug AS role, r.name AS role_name
           FROM users u
           JOIN roles r ON u.role_id = r.id
           ORDER BY u.id`
        );
        res.json(rows);
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to list users" });
      }
    }
  );

  app.get(
    "/api/admin/roles",
    ...auth,
    requirePermission("admin.users.view"),
    async (req, res) => {
      try {
        const rows = await qAll(`SELECT id, slug, name FROM roles ORDER BY id`);
        res.json(rows);
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to list roles" });
      }
    }
  );

  app.get(
    "/api/admin/rbac-overview",
    ...auth,
    requirePermission("admin.users.view"),
    async (req, res) => {
      try {
        const roles = await qAll(`SELECT id, slug, name FROM roles ORDER BY id`);
        const withPerms = [];
        for (const r of roles) {
          const permissions = await qAll(
            `SELECT p.id, p.slug, p.description, p.resource
             FROM permissions p
             INNER JOIN role_permissions rp ON rp.permission_id = p.id
             WHERE rp.role_id = ?
             ORDER BY p.id`,
            [r.id]
          );
          withPerms.push({ ...r, permissions });
        }
        res.json({ roles: withPerms });
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to load RBAC overview" });
      }
    }
  );

  app.get(
    "/api/admin/permissions",
    ...auth,
    requirePermission("admin.rbac.manage"),
    async (req, res) => {
      try {
        const rows = await qAll(
          `SELECT id, slug, description, resource FROM permissions ORDER BY id`
        );
        res.json(rows);
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to list permissions" });
      }
    }
  );

  app.get(
    "/api/admin/users/:id/permissions",
    ...auth,
    requirePermission("admin.rbac.manage"),
    async (req, res) => {
      const targetId = Number(req.params.id);
      if (!Number.isFinite(targetId)) {
        return res.status(400).json({ error: "Invalid user id" });
      }
      try {
        const row = await qGet(
          `SELECT u.id, u.role_id, r.slug AS role_slug FROM users u
           JOIN roles r ON u.role_id = r.id WHERE u.id = ?`,
          [targetId]
        );
        if (!row) {
          return res.status(404).json({ error: "User not found" });
        }

        if (row.role_slug === "super_admin" && req.userRole !== "super_admin") {
          return res.status(403).json({ error: "Forbidden" });
        }

        const rolePermsRows = await qAll(
          `SELECT p.slug FROM permissions p
           INNER JOIN role_permissions rp ON rp.permission_id = p.id
           WHERE rp.role_id = ?`,
          [row.role_id]
        );
        const rolePerms = rolePermsRows.map((r) => r.slug);

        const overrides = await qAll(
          `SELECT p.id AS permission_id, p.slug, up.granted
           FROM user_permissions up
           JOIN permissions p ON p.id = up.permission_id
           WHERE up.user_id = ?`,
          [targetId]
        );

        const effective = await getEffectivePermissions(targetId);
        res.json({
          userId: targetId,
          roleId: row.role_id,
          roleSlug: row.role_slug,
          rolePermissions: rolePerms,
          effective,
          overrides,
        });
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to load user permissions" });
      }
    }
  );

  app.patch(
    "/api/admin/users/:id/role",
    ...auth,
    requireAnyPermission("admin.users.edit", "admin.rbac.manage"),
    async (req, res) => {
      const targetId = Number(req.params.id);
      const roleId = Number(req.body?.roleId);
      if (!Number.isFinite(targetId) || !Number.isFinite(roleId)) {
        return res.status(400).json({ error: "Invalid user id or roleId" });
      }

      try {
        const target = await qGet(
          `SELECT u.id, u.role_id, r.slug FROM users u
           JOIN roles r ON u.role_id = r.id WHERE u.id = ?`,
          [targetId]
        );
        if (!target) {
          return res.status(404).json({ error: "User not found" });
        }

        if (target.slug === "super_admin" && req.userRole !== "super_admin") {
          return res.status(403).json({ error: "Forbidden" });
        }

        const newRole = await qGet(`SELECT id, slug FROM roles WHERE id = ?`, [roleId]);
        if (!newRole) {
          return res.status(400).json({ error: "Invalid role" });
        }

        if (newRole.slug === "super_admin" && req.userRole !== "super_admin") {
          return res
            .status(403)
            .json({ error: "Only super_admin can assign the super_admin role" });
        }

        if (target.slug === "super_admin" && newRole.slug !== "super_admin") {
          const cntRow = await qGet(
            `SELECT COUNT(*) AS c FROM users u
             JOIN roles r ON u.role_id = r.id WHERE r.slug = 'super_admin'`
          );
          if (Number(cntRow?.c ?? 0) <= 1) {
            return res.status(400).json({ error: "Cannot remove the last super_admin" });
          }
        }

        await qRun(`UPDATE users SET role_id = ? WHERE id = ?`, [roleId, targetId]);
        res.json({ ok: true, roleId: newRole.id, roleSlug: newRole.slug });
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to update role" });
      }
    }
  );

  app.put(
    "/api/admin/users/:id/permissions",
    ...auth,
    requirePermission("admin.rbac.manage"),
    async (req, res) => {
      const targetId = Number(req.params.id);
      const { overrides } = req.body || {};
      if (!Number.isFinite(targetId)) {
        return res.status(400).json({ error: "Invalid user id" });
      }
      if (!Array.isArray(overrides)) {
        return res.status(400).json({ error: "overrides must be an array" });
      }

      const target = await qGet(
        `SELECT r.slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`,
        [targetId]
      );
      if (!target) {
        return res.status(404).json({ error: "User not found" });
      }
      if (target.slug === "super_admin" && req.userRole !== "super_admin") {
        return res.status(403).json({ error: "Forbidden" });
      }

      const pool = getPool();
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.execute(`DELETE FROM user_permissions WHERE user_id = ?`, [targetId]);
        const insSql = `INSERT INTO user_permissions (user_id, permission_id, granted) VALUES (?,?,?)`;
        for (const o of overrides) {
          const pid = Number(o.permissionId);
          const granted = o.granted === true ? 1 : 0;
          if (!Number.isFinite(pid)) continue;
          await conn.execute(insSql, [targetId, pid, granted]);
        }
        await conn.commit();
        const effective = await getEffectivePermissions(targetId);
        res.json({ ok: true, effective });
      } catch (e) {
        await conn.rollback();
        console.error(e);
        res.status(500).json({ error: "Failed to save permission overrides" });
      } finally {
        conn.release();
      }
    }
  );
}
