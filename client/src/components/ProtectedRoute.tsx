import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isSessionValid } from "../auth/session";

/**
 * Wraps protected routes: redirects to /login when there is no valid session.
 */
export function ProtectedRoute() {
  const location = useLocation();

  if (!isSessionValid()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
