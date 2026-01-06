import { useLoading } from "../hooks/useLoading";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { useAuth } from "../context/AuthContext";
import App from "../App";

export default function AppWrapper() {
  const { loading } = useLoading();
  const { ready } = useAuth();

  if (loading || !ready) return <LoadingOverlay />;

  return <App />;
}
