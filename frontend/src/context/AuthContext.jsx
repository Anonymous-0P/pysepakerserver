"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { loginUser } from "../services/authService";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const syncAuthFromStorage = () => {
      const token =
        localStorage.getItem("access_token") || localStorage.getItem("access");
      if (!localStorage.getItem("access_token") && localStorage.getItem("access")) {
        localStorage.setItem("access_token", localStorage.getItem("access"));
        localStorage.removeItem("access");
      }
      setIsAuthenticated(Boolean(token));
    };

    syncAuthFromStorage();
    window.addEventListener("storage", syncAuthFromStorage);
    return () => window.removeEventListener("storage", syncAuthFromStorage);
  }, []);

  // ⭐ UPDATED LOGIN
  const login = async (credentials) => {
    setLoading(true);
    try {
      const data = await loginUser(credentials);

      const accessToken = data.access_token || data.access;
      const refreshToken = data.refresh_token || data.refresh;

      // ⭐ SAVE TOKENS (standardized keys)
      if (accessToken) {
        localStorage.setItem("access_token", accessToken);
        localStorage.removeItem("access");
      }
      if (refreshToken) {
        localStorage.setItem("refresh_token", refreshToken);
        localStorage.removeItem("refresh");
      }

      // ⭐ SAVE ROLE (VERY IMPORTANT)
      if (data.role) localStorage.setItem("role", data.role);
      else if (data.is_superuser) localStorage.setItem("role", "admin");
      else localStorage.setItem("role", "user");

      setUser(data.user || null);
      setIsAuthenticated(true);

      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("role");

    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, loading, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
