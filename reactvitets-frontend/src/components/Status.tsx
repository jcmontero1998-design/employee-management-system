import React from "react";
import { capitalizeFirstLetter } from "../utils/helper";

interface StatusProps {
  status: "active" | "inactive"; // string allows future statuses
}

const statusColors: Record<string, string> = {
  active: "bg-primary",
  inactive: "bg-danger",
};

const Status: React.FC<StatusProps> = ({ status }) => {
  const badgeClass = statusColors[status.toLowerCase()] || "bg-secondary"; // default for unknown statuses

  return <span className={`badge ${badgeClass}`}>{capitalizeFirstLetter(status)}</span>;
};

export default Status;
