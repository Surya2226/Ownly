import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getMe,
  getToken,
  clearToken,
} from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load the currently logged-in user's profile
  const loadProfile = async () => {
    const token = getToken();

    // No token = logged out
    if (!token) {
      setProfile(null);
      return null;
    }

    try {
      const data = await getMe();

      setProfile(data);

      return data;
    } catch (error) {
      console.error("Failed to load profile:", error);

      // Invalid/expired token
      clearToken();
      setProfile(null);

      return null;
    }
  };

  // Check login state when application starts
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await loadProfile();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Refresh profile after login/signup
  const refreshProfile = async () => {
    return await loadProfile();
  };

  // Logout
  const logout = () => {
    clearToken();
    setProfile(null);
  };

  // Compatibility with components using `user`
  const user = profile
    ? {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        phone: profile.phone,
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider"
    );
  }

  return context;
};