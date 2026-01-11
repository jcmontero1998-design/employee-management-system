import api from "../api";
import { useAuth } from "../context/AuthContext";
import LoadingPage from "../components/LoadingPage";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { user, ready } = useAuth();
  const [loading, setLoading] = useState(true);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [totalApplicants, setTotalApplicants] = useState(0);
  const navigate = useNavigate();
  const fetchOnce = useRef(false);

  // ✅ HOOK MUST BE HERE
  useEffect(() => {
    if (!user || fetchOnce.current) return;
    fetchOnce.current = true;

    api
      .get("/dashboardTotal", { withCredentials: true })
      .then((res) => {
        setTotalEmployees(res.data.total_employees);
        setTotalApplicants(res.data.total_applicants);
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          alert("You do not have permission to view this dashboard");
          navigate("/dashboard");
        } else if (err.response?.status === 404) {
          alert("Dashboard data not found");
        }
      })
      .finally(() => setLoading(false));
  }, [setLoading, user, navigate]);

  // ✅ Early returns AFTER hooks
  if (loading || !ready) {
    return <LoadingPage />;
  }

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <h5>Please login to continue</h5>
      </div>
    );
  }

  const permissionsArray: string[] = Array.isArray(user.permissions)
    ? user.permissions
    : JSON.parse(user.permissions || "[]");

  return (
    <>
      {/* Header */}
      <div className="mb-4">
        <h4 className="fw-semibold">Dashboard</h4>
        <p className="text-muted mb-0">
          Welcome back, <strong>{user.email}</strong>
        </p>
      </div>

      {/* Stats Cards */}
      <div className="row g-4 mb-4 me-0 ms-0">
        <div className="col-12 col-md-6">
          <div className="card shadow-sm border-0">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">Total Employees</h6>
                <h3 className="fw-bold mb-0">{totalEmployees}</h3>
              </div>
              <i className="bi bi-people-fill fs-1 text-primary" />
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card shadow-sm border-0">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-1">Total Applicants</h6>
                <h3 className="fw-bold mb-0">{totalApplicants}</h3>
              </div>
              <i className="bi bi-person-lines-fill fs-1 text-success" />
            </div>
          </div>
        </div>
      </div>

      {/* Permissions */}
      <div className="card shadow-sm border-0">
        <div className="card-body">
          <h6 className="fw-semibold mb-3">Your Permissions</h6>

          {permissionsArray.length === 0 ? (
            <p className="text-muted mb-0">No permissions assigned</p>
          ) : (
            <ul className="list-group list-group-flush">
              {permissionsArray.map((p) => (
                <li key={p} className="list-group-item">
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
