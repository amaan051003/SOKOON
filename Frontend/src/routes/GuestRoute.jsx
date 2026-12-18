import { Navigate, Outlet } from "react-router-dom";

import useAuth from "../hooks/useAuth";
import { getRoleHome } from "../utils/roleRedirect";

const GuestRoute = () => {
  const { user, status } = useAuth();

  // Redirect an already authenticated user
  if (status === "authenticated" && user) {
    return <Navigate to={getRoleHome(user)} replace />;
  }

  // Allow visitors to access authentication pages
  return <Outlet />;
};

export default GuestRoute;
