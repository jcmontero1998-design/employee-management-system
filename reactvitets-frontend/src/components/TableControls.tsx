import React from "react";
import Select from "react-select";

interface TableControlsProps {
  search: string;
  perPage: number;
  perPageOptions?: number[];
  onSearchChange: (value: string) => void;
  onPerPageChange: (value: number) => void;
  placeholder?: string;
  className?: string;
}

interface Option {
  value: number;
  label: string;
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
  const perPageOptionsFormatted: Option[] = perPageOptions.map((n) => ({
    value: n,
    label: `${n} entries`,
  }));

  return (
    <div className={`d-flex mb-2 ${className} table-controls`}>
      <input
        type="text"
        className="form-control me-2 w-80"
        placeholder={placeholder}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <Select
        value={perPageOptionsFormatted.find((o) => o.value === perPage)}
        options={perPageOptionsFormatted}
        onChange={(option) => option && onPerPageChange(option.value)}
        classNamePrefix="per-page w-20"
        isSearchable={false}
      />
    </div>
  );
};

export default TableControls;
