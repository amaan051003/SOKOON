import { Outlet } from "react-router-dom";

const ArtistLayout = () => {
  return (
    <div className="min-h-screen w-full">
      {/* Artist sidebar will be added later */}

      <main className="min-h-screen">
        <Outlet />
      </main>

      {/* Artist dashboard components will be added later */}
    </div>
  );
};

export default ArtistLayout;
