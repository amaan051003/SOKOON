import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth";
import { getRoleHome } from "../utils/roleRedirect";

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, status, checkAuth } = useAuth();
  const location = useLocation();

  // Verify session only when authentication is unknown
  useEffect(() => {
    if (status === "idle") {
      checkAuth();
    }
  }, [status, checkAuth]);

  // Wait for backend verification
  if (status === "idle" || status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Verifying your Sokoon session...
      </div>
    );
  }

  // Backend unavailable
  if (status === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p>Unable to verify your session.</p>

        <button onClick={checkAuth}>Try again</button>
      </div>
    );
  }

  // No valid authenticated user
  if (status !== "authenticated" || !user) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  // Verify user role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHome(user)} replace />;
  }

  // Authorized access
  return <Outlet />;
};

export default ProtectedRoute;
