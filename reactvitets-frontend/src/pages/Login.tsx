import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "../styles/Login.css";
import { useLoading } from "../hooks/useLoading";
import { LoadingOverlay } from "../components/LoadingOverlay";

export default function Login() {
  const { login, user, ready } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loading } = useLoading();

  useEffect(() => {
    if (ready && user && location.pathname === "/login") {
      navigate("/dashboard", { replace: true });
    }
  }, [ready, user, navigate]);

  if (!ready || loading || user) return <LoadingOverlay />;

  const handleLogin = async () => {
    await login(email, password, false);
    // navigation will be handled by useEffect
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="page-name">Employee Management System</div>
        <div className="page-tagline">
          An Employee Management System (EMS) is a software application designed
          to store, manage, and organize employee information within an
          organization. It helps administrators and HR personnel efficiently
          handle employee-related tasks in a centralized and secure system.
        </div>
      </div>
      <div className="auth-right">
        <form onSubmit={handleLogin}>
          <div className="login-card">
            <input
              type="text"
              placeholder="Email"
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              className="login-btn"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log in"}
            </button>

            <a href="#" className="forgot-link">
              Forgot password?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
