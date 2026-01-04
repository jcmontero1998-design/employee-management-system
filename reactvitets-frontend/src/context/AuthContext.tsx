import { createContext, useContext } from "react";

export interface User {
  id: number;
  email: string;
  permissions: string[];
}

interface AuthContextType {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};
