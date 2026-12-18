import { matchPath, useLocation } from "react-router-dom";

import AuthRoutes from "./authRoutes";
import UserRoutes from "./UserRoutes.jsx";
import ArtistRoutes from "./ArtistRoutes";
import NotFound from "../pages/public/NotFound";

const KNOWN_ROUTES = [
  "/",
  "/register",
  "/artist/register",
  "/forgot-password",
  "/logout",
  "/home",
  "/explore",
  "/search",
  "/library",
  "/liked-songs",
  "/history",
  "/playlists",
  "/playlists/:playlistId",
  "/profile",
  "/artist/dashboard",
  "/artist/upload",
  "/artist/songs",
  "/artist/songs/:songId/edit",
  "/artist/profile",
  "/artist/analytics",
  "/artist/settings",
];

const AppRoutes = () => {
  const { pathname } = useLocation();
  const isKnownRoute = KNOWN_ROUTES.some((pattern) =>
    matchPath({ path: pattern, end: true }, pathname),
  );

  return (
    <>
      <AuthRoutes />
      <UserRoutes />
      <ArtistRoutes />
      {!isKnownRoute && <NotFound />}
    </>
  );
};

export default AppRoutes;
