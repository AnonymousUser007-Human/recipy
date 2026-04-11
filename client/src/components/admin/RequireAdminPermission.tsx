import { Navigate, Outlet, useLocation } from "react-router-dom";
import { hasPermission } from "../../auth/session";

type Props = { permission: string };

/** Nested admin routes that need a specific permission (server still enforces). */
export function RequireAdminPermission({ permission }: Props) {
  const location = useLocation();
  if (!hasPermission(permission)) {
    return <Navigate to="/admin" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
