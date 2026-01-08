const LoadingPage: React.FC = () => {
  return (
    <div className="loading-overlay">
      <div className="loading-box">
        <div className="spinner-border text-primary" role="status" />
        <div className="mt-3 fw-semibold">Loading...</div>
      </div>
    </div>
  );
};

export default LoadingPage;
