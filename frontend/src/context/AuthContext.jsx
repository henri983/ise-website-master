import React, { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser, loginUser, registerUser } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("ise_token"));
  const [loading, setLoading] = useState(true);

  const saveSession = (authData) => {
    localStorage.setItem("ise_token", authData.token);
    setToken(authData.token);
    setUser(authData.user);
  };

  const register = async (formData) => {
    const data = await registerUser(formData);
    saveSession(data);
    return data;
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    saveSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("ise_token");
    setToken(null);
    setUser(null);
  };

  const loadUser = async () => {
    const storedToken = localStorage.getItem("ise_token");

    if (!storedToken) {
      setLoading(false);
      return;
    }

    try {
      const data = await getCurrentUser();
      setUser(data.user);
      setToken(storedToken);
    } catch (error) {
      console.error("Session invalide :", error);
      localStorage.removeItem("ise_token");
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === "admin",
        register,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};