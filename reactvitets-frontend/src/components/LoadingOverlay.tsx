import { useLoading } from "../hooks/useLoading";

export const LoadingOverlay = () => {
  const { loading } = useLoading();

  if (!loading) return null;

  return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
};
    