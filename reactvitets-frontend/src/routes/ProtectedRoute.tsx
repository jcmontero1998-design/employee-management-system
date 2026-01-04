import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return null; // wait for fetchMe

  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />;
}
