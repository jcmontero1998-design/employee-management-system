
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Login() {
  const { login, user, ready } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  

  useEffect(() => {
    if (ready && user && location.pathname === "/login") {
      navigate("/dashboard", { replace: true });
    } 
  }, [ready, user, navigate, location.pathname]);

  if (!ready) return null;

  const handleLogin = async () => {
    await login(email, password, false);
    // navigation will be handled by useEffect
  };

  return (
    <div>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}
