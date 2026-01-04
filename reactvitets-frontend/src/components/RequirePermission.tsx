import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface RequirePermissionProps {
  permission: string;
  children: React.ReactNode;
  redirectTo?: string;
}

export default function RequirePermission({
  permission,
  children,
  redirectTo = "/dashboard",
}: RequirePermissionProps) {
  const { user, ready } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && user && !user.permissions.includes(permission)) {
      navigate(redirectTo, { replace: true });
    }
  }, [ready, user, permission, redirectTo, navigate]);

  if (!ready) return <p>Loading...</p>;
  if (!user) return <p>Please login</p>;
  if (!user.permissions.includes(permission)) return null;

  return <>{children}</>;
}
