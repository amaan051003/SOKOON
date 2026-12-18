import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import ListenerLayout from "../layouts/ListenerLayout";

// Listener pages
import Home from "../pages/listener/Home";
import Explore from "../pages/listener/Explore";
import Search from "../pages/listener/Search";
import Library from "../pages/listener/Library";
import LikedSongs from "../pages/listener/LikedSongs";
import History from "../pages/listener/History";
import Playlists from "../pages/listener/Playlists";
import PlaylistDetails from "../pages/listener/PlaylistDetails";
import Profile from "../pages/listener/Profile";

const UserRoutes = () => {
  return (
    <Routes>
      {/* Protected listening experience */}
      <Route element={<ProtectedRoute allowedRoles={["user", "artist"]} />}>
        <Route element={<ListenerLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/search" element={<Search />} />
          <Route path="/library" element={<Library />} />
          <Route path="/liked-songs" element={<LikedSongs />} />
          <Route path="/history" element={<History />} />
          <Route path="/playlists" element={<Playlists />} />
          <Route path="/playlists/:playlistId" element={<PlaylistDetails />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Ignore routes belonging to other route groups */}
      <Route path="*" element={null} />
    </Routes>
  );
};

export default UserRoutes;
