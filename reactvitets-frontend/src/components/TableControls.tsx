import React from "react";

interface TableControlsProps {
  search: string;
  perPage: number;
  perPageOptions?: number[];
  onSearchChange: (value: string) => void;
  onPerPageChange: (value: number) => void;
  placeholder?: string;
  className?: string;
}

const TableControls: React.FC<TableControlsProps> = ({
  search,
  perPage,
  perPageOptions = [5, 10, 25, 50, 100],
  onSearchChange,
  onPerPageChange,
  placeholder = "Search...",
  className = "",
}) => {
  return (
    <div className={`d-flex mb-2 ${className}`}>
      <input
        type="text"
        className="form-control me-2"
        placeholder={placeholder}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <select
        className="form-select w-auto"
        value={perPage}
        onChange={(e) => onPerPageChange(Number(e.target.value))}
      >
        {perPageOptions.map((n) => (
          <option key={n} value={n}>
            {n} / page
          </option>
        ))}
      </select>
    </div>
  );
};

export default TableControls;
