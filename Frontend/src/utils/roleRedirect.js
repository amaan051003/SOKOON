export const getRoleHome = (user) => {
  switch (user?.role) {
    case "artist":
      return "/artist/dashboard";

    case "user":
      return "/home";

    default:
      return "/";
  }
};
