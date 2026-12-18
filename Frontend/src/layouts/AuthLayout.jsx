import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <main className="min-h-screen w-full">
      <Outlet />
    </main>
  );
};

export default AuthLayout;
