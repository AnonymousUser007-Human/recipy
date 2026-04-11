import app from "./RouteConfig.js";
import BetterSqlite3 from "better-sqlite3";
import { DB_PATH } from "../database/rbacBootstrap.js";
import {
  authenticateJwt,
  attachRbac,
  requirePermission,
  requireAnyPermission,
} from "../middleware/authMiddleware.js";
import { getEffectivePermissions } from "../services/rbacService.js";

function openAdminDb() {
  return new BetterSqlite3(DB_PATH);
}

const auth = [authenticateJwt, attachRbac];

const AdminRoutes = () => {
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
    (req, res) => {
      const db = openAdminDb();
      try {
        const recipes = db.prepare(`SELECT COUNT(*) as c FROM recipes`).get().c;
        const canSeeUsers =
          req.userRole === "super_admin" ||
          req.userPermissions?.includes("admin.users.view");
        const payload = { recipes };
        if (canSeeUsers) {
          const users = db.prepare(`SELECT COUNT(*) as c FROM users`).get().c;
          res.json({ ...payload, users });
        } else {
          res.json(payload);
        }
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to load stats" });
      } finally {
        db.close();
      }
    }
  );

  app.get(
    "/api/admin/users",
    ...auth,
    requirePermission("admin.users.view"),
    (req, res) => {
      const db = openAdminDb();
      try {
        const rows = db
          .prepare(
            `SELECT u.id, u.username, u.email, u.role_id, r.slug AS role, r.name AS role_name
             FROM users u
             JOIN roles r ON u.role_id = r.id
             ORDER BY u.id`
          )
          .all();
        res.json(rows);
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to list users" });
      } finally {
        db.close();
      }
    }
  );

  app.get(
    "/api/admin/roles",
    ...auth,
    requirePermission("admin.users.view"),
    (req, res) => {
      const db = openAdminDb();
      try {
        const rows = db
          .prepare(`SELECT id, slug, name FROM roles ORDER BY id`)
          .all();
        res.json(rows);
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to list roles" });
      } finally {
        db.close();
      }
    }
  );

  /** Roles with their default permissions (read-only reference for admins). */
  app.get(
    "/api/admin/rbac-overview",
    ...auth,
    requirePermission("admin.users.view"),
    (req, res) => {
      const db = openAdminDb();
      try {
        const roles = db
          .prepare(`SELECT id, slug, name FROM roles ORDER BY id`)
          .all();
        const permStmt = db.prepare(
          `SELECT p.id, p.slug, p.description, p.resource
           FROM permissions p
           INNER JOIN role_permissions rp ON rp.permission_id = p.id
           WHERE rp.role_id = ?
           ORDER BY p.id`
        );
        const withPerms = roles.map((r) => ({
          ...r,
          permissions: permStmt.all(r.id),
        }));
        res.json({ roles: withPerms });
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to load RBAC overview" });
      } finally {
        db.close();
      }
    }
  );

  app.get(
    "/api/admin/permissions",
    ...auth,
    requirePermission("admin.rbac.manage"),
    (req, res) => {
      const db = openAdminDb();
      try {
        const rows = db
          .prepare(
            `SELECT id, slug, description, resource FROM permissions ORDER BY id`
          )
          .all();
        res.json(rows);
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to list permissions" });
      } finally {
        db.close();
      }
    }
  );

  app.get(
    "/api/admin/users/:id/permissions",
    ...auth,
    requirePermission("admin.rbac.manage"),
    (req, res) => {
      const targetId = Number(req.params.id);
      if (!Number.isFinite(targetId)) {
        return res.status(400).json({ error: "Invalid user id" });
      }
      const db = openAdminDb();
      try {
        const row = db
          .prepare(
            `SELECT u.id, u.role_id, r.slug AS role_slug FROM users u
             JOIN roles r ON u.role_id = r.id WHERE u.id = ?`
          )
          .get(targetId);
        if (!row) {
          return res.status(404).json({ error: "User not found" });
        }

        if (row.role_slug === "super_admin" && req.userRole !== "super_admin") {
          return res.status(403).json({ error: "Forbidden" });
        }

        const rolePerms = db
          .prepare(
            `SELECT p.slug FROM permissions p
             INNER JOIN role_permissions rp ON rp.permission_id = p.id
             WHERE rp.role_id = ?`
          )
          .all(row.role_id)
          .map((r) => r.slug);

        const overrides = db
          .prepare(
            `SELECT p.id AS permission_id, p.slug, up.granted
             FROM user_permissions up
             JOIN permissions p ON p.id = up.permission_id
             WHERE up.user_id = ?`
          )
          .all(targetId);

        const effective = getEffectivePermissions(targetId);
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
      } finally {
        db.close();
      }
    }
  );

  app.patch(
    "/api/admin/users/:id/role",
    ...auth,
    requireAnyPermission("admin.users.edit", "admin.rbac.manage"),
    (req, res) => {
      const targetId = Number(req.params.id);
      const roleId = Number(req.body?.roleId);
      if (!Number.isFinite(targetId) || !Number.isFinite(roleId)) {
        return res.status(400).json({ error: "Invalid user id or roleId" });
      }

      const db = openAdminDb();
      try {
        const target = db
          .prepare(
            `SELECT u.id, u.role_id, r.slug FROM users u
             JOIN roles r ON u.role_id = r.id WHERE u.id = ?`
          )
          .get(targetId);
        if (!target) {
          return res.status(404).json({ error: "User not found" });
        }

        if (target.slug === "super_admin" && req.userRole !== "super_admin") {
          return res.status(403).json({ error: "Forbidden" });
        }

        const newRole = db.prepare(`SELECT id, slug FROM roles WHERE id = ?`).get(roleId);
        if (!newRole) {
          return res.status(400).json({ error: "Invalid role" });
        }

        if (newRole.slug === "super_admin" && req.userRole !== "super_admin") {
          return res
            .status(403)
            .json({ error: "Only super_admin can assign the super_admin role" });
        }

        if (target.slug === "super_admin" && newRole.slug !== "super_admin") {
          const superCount = db
            .prepare(
              `SELECT COUNT(*) as c FROM users u
               JOIN roles r ON u.role_id = r.id WHERE r.slug = 'super_admin'`
            )
            .get().c;
          if (superCount <= 1) {
            return res
              .status(400)
              .json({ error: "Cannot remove the last super_admin" });
          }
        }

        db.prepare(`UPDATE users SET role_id = ? WHERE id = ?`).run(
          roleId,
          targetId
        );
        res.json({ ok: true, roleId: newRole.id, roleSlug: newRole.slug });
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to update role" });
      } finally {
        db.close();
      }
    }
  );

  app.put(
    "/api/admin/users/:id/permissions",
    ...auth,
    requirePermission("admin.rbac.manage"),
    (req, res) => {
      const targetId = Number(req.params.id);
      const { overrides } = req.body || {};
      if (!Number.isFinite(targetId)) {
        return res.status(400).json({ error: "Invalid user id" });
      }
      if (!Array.isArray(overrides)) {
        return res.status(400).json({ error: "overrides must be an array" });
      }

      const db = openAdminDb();
      try {
        const target = db
          .prepare(
            `SELECT r.slug FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?`
          )
          .get(targetId);
        if (!target) {
          return res.status(404).json({ error: "User not found" });
        }
        if (target.slug === "super_admin" && req.userRole !== "super_admin") {
          return res.status(403).json({ error: "Forbidden" });
        }

        const run = db.transaction(() => {
          db.prepare(`DELETE FROM user_permissions WHERE user_id = ?`).run(
            targetId
          );
          const ins = db.prepare(
            `INSERT INTO user_permissions (user_id, permission_id, granted) VALUES (?,?,?)`
          );
          for (const o of overrides) {
            const pid = Number(o.permissionId);
            const granted = o.granted === true ? 1 : 0;
            if (!Number.isFinite(pid)) continue;
            ins.run(targetId, pid, granted);
          }
        });
        run();
        res.json({ ok: true, effective: getEffectivePermissions(targetId) });
      } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to save permission overrides" });
      } finally {
        db.close();
      }
    }
  );
};

export default AdminRoutes;
