import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import ArtistLayout from "../layouts/ArtistLayout";

// Artist pages
import Dashboard from "../pages/artist/Dashboard";
import UploadMusic from "../pages/artist/UploadMusic";
import MySongs from "../pages/artist/MySongs";
import EditSong from "../pages/artist/EditSong";
import ArtistProfile from "../pages/artist/ArtistProfile";
import Analytics from "../pages/artist/Analytics";
import Settings from "../pages/artist/Settings";

const ArtistRoutes = () => {
  return (
    <Routes>
      {/* Artist-only protected section */}
      <Route element={<ProtectedRoute allowedRoles={["artist"]} />}>
        <Route element={<ArtistLayout />}>
          <Route path="/artist/dashboard" element={<Dashboard />} />

          <Route path="/artist/upload" element={<UploadMusic />} />

          <Route path="/artist/songs" element={<MySongs />} />

          <Route path="/artist/songs/:songId/edit" element={<EditSong />} />

          <Route path="/artist/profile" element={<ArtistProfile />} />

          <Route path="/artist/analytics" element={<Analytics />} />

          <Route path="/artist/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Ignore routes belonging to other groups */}
      <Route path="*" element={null} />
    </Routes>
  );
};

export default ArtistRoutes;
