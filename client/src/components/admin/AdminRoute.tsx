import { Navigate, Outlet, useLocation } from "react-router-dom";
import { hasPermission, isSessionValid } from "../../auth/session";

/** Requires login and `admin.dashboard` (super_admin has all permissions). */
export function AdminRoute() {
  const location = useLocation();

  if (!isSessionValid()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!hasPermission("admin.dashboard")) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
