import { verifyToken } from "../config/jwt.js";
import { getEffectivePermissions, getUserRoleSlug } from "../services/rbacService.js";

export function authenticateJwt(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid Authorization header" });
  }
  try {
    const token = auth.slice(7);
    const payload = verifyToken(token);
    req.userId = Number(payload.sub);
    if (!req.userId) {
      return res.status(401).json({ error: "Invalid token payload" });
    }
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

/** Loads role + permissions onto req after JWT */
export async function attachRbac(req, res, next) {
  try {
    req.userRole = await getUserRoleSlug(req.userId);
    req.userPermissions = await getEffectivePermissions(req.userId);
    next();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "RBAC load failed" });
  }
}

export function requirePermission(permissionSlug) {
  return (req, res, next) => {
    if (req.userRole === "super_admin") return next();
    if (req.userPermissions?.includes(permissionSlug)) return next();
    return res.status(403).json({ error: "Forbidden", required: permissionSlug });
  };
}

/** Pass if the user has any of the listed permissions (or is super_admin). */
export function requireAnyPermission(...permissionSlugs) {
  return (req, res, next) => {
    if (req.userRole === "super_admin") return next();
    for (const slug of permissionSlugs) {
      if (req.userPermissions?.includes(slug)) return next();
    }
    return res.status(403).json({ error: "Forbidden", required: permissionSlugs });
  };
}
