import React from "react";

interface PaginationProps {
  page: number;
  total: number;
  perPage: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const Pagination: React.FC<PaginationProps> = ({
  page,
  total,
  perPage,
  onPageChange,
  className = "",
}) => {
  const totalPages = Math.ceil(total / perPage);

  if (totalPages <= 1) return null;

  const start = (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, total);

  const getPages = () => {
    const pages: number[] = [];

    for (let p = 1; p <= totalPages; p++) {
      if (p === 1 || p === totalPages || Math.abs(p - page) <= 2) {
        pages.push(p);
      }
    }

    return pages;
  };

  return (
    <nav
      className={`d-flex justify-content-between align-items-center ${className}`}
    >
      {/* LEFT INFO */}
      <span className="text-muted">
        Showing <strong>{start}</strong> to <strong>{end}</strong> of{" "}
        <strong>{total}</strong> entries
      </span>

      {/* PAGINATION */}
      <ul className="pagination mb-0">
        {/* Previous */}
        <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
          >
            Previous
          </button>
        </li>

        {getPages().map((p) => (
          <li
            key={p}
            className={`page-item ${p === page ? "active" : ""}`}
          >
            <button
              className="page-link"
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          </li>
        ))}

        {/* Next */}
        <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;
