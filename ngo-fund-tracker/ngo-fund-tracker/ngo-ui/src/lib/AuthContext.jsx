"use client";
import { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext(null);
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("ngo_user");
    const token  = localStorage.getItem("ngo_token");
    if (stored && token) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  // Register new user
  const register = useCallback(async ({ name, email, password, walletAddress, role }) => {
    setAuthError(null);
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, walletAddress, role }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error);
    localStorage.setItem("ngo_token", json.data.token);
    localStorage.setItem("ngo_user", JSON.stringify(json.data));
    setUser(json.data);
    return json.data;
  }, []);

  // Login with email + password
  const login = useCallback(async ({ email, password }) => {
    setAuthError(null);
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error);
    localStorage.setItem("ngo_token", json.data.token);
    localStorage.setItem("ngo_user", JSON.stringify(json.data));
    setUser(json.data);
    return json.data;
  }, []);

  // Login with wallet address
  const loginWithWallet = useCallback(async (walletAddress) => {
    setAuthError(null);
    const res = await fetch(`${API_URL}/api/auth/login-wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ walletAddress }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error);
    localStorage.setItem("ngo_token", json.data.token);
    localStorage.setItem("ngo_user", JSON.stringify(json.data));
    setUser(json.data);
    return json.data;
  }, []);

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem("ngo_token");
    localStorage.removeItem("ngo_user");
    setUser(null);
  }, []);

  // Get auth token
  const getToken = useCallback(() => {
    return localStorage.getItem("ngo_token");
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      authError,
      isLoggedIn: !!user,
      isNGOAdmin: user?.role === "ngo_admin",
      register,
      login,
      loginWithWallet,
      logout,
      getToken,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};