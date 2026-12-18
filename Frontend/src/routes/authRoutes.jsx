import { Routes, Route } from "react-router-dom";

// Layout
import AuthLayout from "../layouts/AuthLayout";

// Authentication pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import Logout from "../pages/auth/logout";

// Route guards
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoute";

const AuthRoutes = () => {
  return (
    <Routes>
      {/* Guest authentication pages */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/artist/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
      </Route>

      {/* Authenticated logout */}
      <Route element={<ProtectedRoute allowedRoles={["user", "artist"]} />}>
        <Route path="/logout" element={<Logout />} />
      </Route>

      {/* Ignore routes belonging to other groups */}
      <Route path="*" element={null} />
    </Routes>
  );
};

export default AuthRoutes;
