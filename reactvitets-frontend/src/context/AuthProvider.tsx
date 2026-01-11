import { useEffect, useState, useRef } from "react";
import api from "../api";
import { AuthContext } from "./AuthContext";
import type { User } from "./AuthContext";
import type { ReactNode } from "react";
import { useLoading } from "../hooks/useLoading";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const { setLoading } = useLoading();
  const fetchOnce = useRef(false);

  const fetchMe = async () => {
    try {
      const res = await api.get("/me", { withCredentials: true });
      //console.log("User:", res.data);
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  };

  useEffect(() => {
    if (fetchOnce.current) return; // prevent double fetch
    fetchOnce.current = true;
    const loadUser = async () => {
      setLoading(true); // show spinner immediately
      try {
        await fetchMe(); // fetch the current user
      } finally {
        setLoading(false); // hide spinner after fetchMe completes
      }
    };

    loadUser(); // call the async function
  }, [setLoading]);

  const login = async (email: string, password: string, remember: boolean) => {
    setLoading(true);
    try {
      const res = await api.post("/login", { email, password, remember });
      setUser(res.data.user); // use response from login
    } catch (err) {
      if (import.meta.env.DEV) console.error("Login failed", err);
      setUser(null);
      setReady(true);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.post("/logout");
      setUser(null);
      setReady(true);
    } catch (err) {
      if (import.meta.env.DEV) console.error("Logout failed", err);
      setUser(null);
      setReady(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, ready, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
