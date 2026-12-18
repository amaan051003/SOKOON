import { createContext, useCallback, useMemo, useRef, useState } from "react";

import {
  loginUser,
  registerUser,
  registerArtist,
  logoutUser,
  getCurrentUser,
} from "../services/auth.service";

export const AuthContext = createContext(null);

const extractUser = (response) => {
  return response?.user ?? response?.data?.user ?? null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // idle | checking | authenticated | anonymous | error
  const [status, setStatus] = useState("idle");
  const [authError, setAuthError] = useState(null);

  const checkPromiseRef = useRef(null);

  const isAuthenticated = Boolean(user);
  const loading = status === "checking";

  // Verify an existing session when a protected route requests it
  const checkAuth = useCallback(() => {
    if (checkPromiseRef.current) {
      return checkPromiseRef.current;
    }

    setStatus("checking");
    setAuthError(null);

    const request = (async () => {
      try {
        const response = await getCurrentUser();
        const currentUser = extractUser(response);

        if (!currentUser) {
          setUser(null);
          setStatus("anonymous");
          return null;
        }

        setUser(currentUser);
        setStatus("authenticated");

        return currentUser;
      } catch (error) {
        setUser(null);

        if ([401, 403].includes(error.response?.status)) {
          setStatus("anonymous");
        } else {
          setStatus("error");
          setAuthError(error);
        }

        return null;
      } finally {
        checkPromiseRef.current = null;
      }
    })();

    checkPromiseRef.current = request;

    return request;
  }, []);

  // Login listener or artist
  const login = useCallback(async (credentials) => {
    setStatus("checking");
    setAuthError(null);

    try {
      const response = await loginUser(credentials);

      let loggedInUser = extractUser(response);

      // Verify session only if login response has no user object
      if (!loggedInUser) {
        const session = await getCurrentUser();
        loggedInUser = extractUser(session);
      }

      if (!loggedInUser) {
        throw new Error("Unable to retrieve authenticated user.");
      }

      setUser(loggedInUser);
      setStatus("authenticated");

      return loggedInUser;
    } catch (error) {
      setUser(null);
      setStatus("anonymous");
      throw error;
    }
  }, []);

  // Register listener
  const register = useCallback(async (userData) => {
    const response = await registerUser(userData);
    const registeredUser = extractUser(response);

    if (registeredUser) {
      setUser(registeredUser);
      setStatus("authenticated");
    }

    return response;
  }, []);

  // Register artist
  const registerAsArtist = useCallback(async (artistData) => {
    const response = await registerArtist(artistData);
    const registeredArtist = extractUser(response);

    if (registeredArtist) {
      setUser(registeredArtist);
      setStatus("authenticated");
    }

    return response;
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setStatus("anonymous");
      setAuthError(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      loading,
      authError,
      isAuthenticated,
      login,
      register,
      registerAsArtist,
      logout,
      checkAuth,
    }),
    [
      user,
      status,
      loading,
      authError,
      isAuthenticated,
      login,
      register,
      registerAsArtist,
      logout,
      checkAuth,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
