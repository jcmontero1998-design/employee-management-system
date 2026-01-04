import { useEffect, useState } from "react";
import api from "../api";
import { AuthContext } from "./AuthContext";
import type { User } from "./AuthContext";
import type { ReactNode } from "react";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const fetchMe = async () => {
    try {
      const res = await api.get("/me", {
        withCredentials: true,
      });
      //console.log("User:", res.data);
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (email: string, password: string, remember: boolean) => {
    await api.post("/login", { email, password, remember });
    await fetchMe();
  };

  const logout = async () => {
    try {
      // 1. Tell the server to delete the cookies first
      await api.post("/logout");
    } catch (err) {
      console.error("Logout failed on server", err);
    } finally {
      // 2. Clear local state ONLY after the server attempt
      setUser(null);
      setReady(true);
      // Optional: Force a redirect to login to be safe
      // navigate("/login");
    }
  };

  return (
    <AuthContext.Provider value={{ user, ready, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
