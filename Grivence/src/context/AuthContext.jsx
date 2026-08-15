import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { API } from "../config/api";

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("token") : null));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    axios
      .get(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!cancelled && res.data?.user) setUser(res.data.user);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [token]);

 const login = (newToken, userData) => {
  if (typeof window !== "undefined" && newToken) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData)); // 🔥 ADD THIS
  }

  setToken(newToken);
  setUser(userData || null);
};

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
    }
    setToken(null);
    setUser(null);
  };

  const value = { user, loading, setUser, logout, login, token };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
