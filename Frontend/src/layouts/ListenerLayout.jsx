import { Outlet } from "react-router-dom";

const ListenerLayout = () => {
  return (
    <div className="min-h-screen w-full">
      {/* Sidebar and navigation will be added later */}

      <main className="min-h-screen">
        <Outlet />
      </main>

      {/* Persistent music player will be added later */}
    </div>
  );
};

export default ListenerLayout;
