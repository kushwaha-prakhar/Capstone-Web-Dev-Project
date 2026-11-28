import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      if (!localStorage.getItem("asklive.accessToken")) {
        setLoading(false);
        return;
      }
      try {
        const data = await apiFetch("/api/auth/me");
        setUser(data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  function saveSession(data) {
    localStorage.setItem("asklive.accessToken", data.accessToken);
    localStorage.setItem("asklive.refreshToken", data.refreshToken);
    setUser(data.user);
  }

  async function login(email, password) {
    const data = await apiFetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    saveSession(data);
  }

  async function register(name, email, password, role) {
    const data = await apiFetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    saveSession(data);
  }

  async function logout() {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      // Local logout must still work if the server or token is unavailable.
    }
    localStorage.removeItem("asklive.accessToken");
    localStorage.removeItem("asklive.refreshToken");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
