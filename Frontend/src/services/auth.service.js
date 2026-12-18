import api from "./api";

// Register listener
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Register artist
export const registerArtist = async (artistData) => {
  const response = await api.post("/artist/register", artistData);
  return response.data;
};

// Login
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

// Logout
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// Get current authenticated user
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// Request password reset link
export const forgotPassword = async (payload) => {
  const body = typeof payload === "string" ? { email: payload } : payload;
  const response = await api.post("/auth/forgot-password", body);
  return response.data;
};
