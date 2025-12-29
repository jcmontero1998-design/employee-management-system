import { useAuth } from "../hooks/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function Invoice() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && user && !user.permissions.includes("viewInvoice")) {
      navigate("/dashboard", { replace: true });
    }
  }, [ready, user, navigate]);

  if (!ready) return <p>Loading...</p>;
  if (!user) return <p>Please login</p>;

  if (!user.permissions.includes("viewInvoice")) {
    return null; // 🚫 prevent render
  }

  return <h1>Invoice Page - You can view invoices!</h1>;
}
