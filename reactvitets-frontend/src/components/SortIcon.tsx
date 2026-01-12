import type { Sort } from "../types/sort";

interface SortIconProps {
  field: string;
  sort: Sort;
  className?: string;
}

const SortIcon = ({ field, sort, className = "" }: SortIconProps) => {
  if (sort.field !== field) {
    return (
     ""
    );
  }

  return sort.order === "ASC" ? (
    <i
      className={`fa fa-sort-amount-asc ms-1 ${className}`}
      aria-hidden="true"
    />
  ) : (
    <i
      className={`fa fa-sort-amount-desc ms-1 ${className}`}
      aria-hidden="true"
    />
  );
};

export default SortIcon;
