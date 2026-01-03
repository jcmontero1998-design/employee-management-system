import React from "react";

interface StatusProps {
  status: "hired" | "terminated" | "resigned" | "onboarding"; // string allows future statuses
}

const statusColors: Record<string, string> = {
  hired: "bg-success",
  terminated: "bg-danger",
  resigned: "bg-warning",
  onboarding: "bg-info",
};

const EmployeeStatus: React.FC<StatusProps> = ({ status }) => {
  const badgeClass = statusColors[status.toLowerCase()] || "bg-secondary"; // default for unknown statuses

  return <span className={`badge ${badgeClass}`}>{status}</span>;
};

export default EmployeeStatus;
