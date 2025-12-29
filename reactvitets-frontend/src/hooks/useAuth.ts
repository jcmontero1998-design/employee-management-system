import { useState, useEffect } from "react";
import api from "../api";

interface User {
  id: number;
  email: string;
  permissions: string[];
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const fetchMe = async () => {
    try {
      const res = await api.get("/me");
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
    await api.post("/logout");
    setUser(null);
  };

  return { user, ready, login, logout };
};
