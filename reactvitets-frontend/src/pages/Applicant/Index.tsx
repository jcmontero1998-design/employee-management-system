import api from "../../api";
import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { formatFullname } from "../../types/utils";
import type { Employee } from "../../types/employee";
import type { Sort } from "../../types/sort";
import EmployeeStatus from "../../components/EmployeeStatus";
import Pagination from "../../components/Pagination";
import TableControls from "../../components/TableControls";
import LoadingPage from "../../components/LoadingPage";
import PageHeader from "../../components/PageHeader";
import SortIcon from "../../components/SortIcon";

const Employees = () => {
  const [applicant, setApplicant] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);

  const [sort, setSort] = useState<Sort>({ field: "name", order: "ASC" });

  const abortControllerRef = useRef<AbortController | null>(null);
  const navigate = useNavigate();

  const triggerLoading = () => {
    setLoading(true);
    setInitialLoad(false);
  };

  const fetchData = useCallback(() => {
    setError(null);
    triggerLoading();

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    api
      .get("/applicant", {
        params: {
          page,
          perPage,
          search,
          sortField: sort.field,
          sortOrder: sort.order,
        },
        signal: controller.signal,
      })
      .then((res) => {
        setApplicant(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => {
        if (err.name !== "CanceledError") {
          if (import.meta.env.DEV) console.error(err);
          setError("Failed to load applicant");
        }
      })
      .finally(() => {
        setLoading(false);
        setInitialLoad(false); // ✅ important
      });
  }, [page, perPage, search, sort]);

  // Debounced fetch
  useEffect(() => {
    const delay = setTimeout(fetchData, 500);
    return () => clearTimeout(delay);
  }, [fetchData]);

  const handleSort = (field: string) => {
    setSort((prev) => ({
      field,
      order: prev.field === field && prev.order === "ASC" ? "DESC" : "ASC",
    }));
  };

  const handleAdd = () => navigate("/applicant/create");

  const handleDelete = (id: number) => {
    if (!window.confirm("Delete this applicant?")) return;

    api.delete(`/delete/${id}`).then(fetchData);
  };

  return (
    <>
      <PageHeader
        title="Applicant List"
        buttonLabel="Add Applicant"
        buttonType="add"
        onButtonClick={handleAdd}
      />

      <TableControls
        search={search}
        perPage={perPage}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onPerPageChange={(value) => {
          triggerLoading();
          setPerPage(value);
          setPage(1);
        }}
      />

      {/* Table */}
      {loading || initialLoad ? (
        <LoadingPage />
      ) : error ? (
        <p className="text-danger">{error}</p>
      ) : applicant.length === 0 ? (
        <p className="text-center">No applicant found</p>
      ) : (
        <>
          <div className="table-responsive table-wrapper">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th onClick={() => handleSort("name")}>
                    Employee <SortIcon field="name" sort={sort} />
                  </th>
                  <th onClick={() => handleSort("email")}>
                    Email <SortIcon field="email" sort={sort} />
                  </th>
                  <th onClick={() => handleSort("contact")}>
                    Contact <SortIcon field="contact" sort={sort} />
                  </th>
                  <th onClick={() => handleSort("status")}>
                    Status <SortIcon field="status" sort={sort} />
                  </th>
                  <th className="text-end pe-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {applicant.map((emp) => (
                  <tr key={emp.id}>
                    <td>{formatFullname(emp, "last_first_middle")}</td>
                    <td>{emp.email}</td>
                    <td>{emp.contact}</td>
                    <td>
                      <EmployeeStatus status={emp.status} />
                    </td>
                    <td className="text-end pe-3 action">
                      <button
                        className="btn btn-sm btn-primary me-2"
                        onClick={() => navigate(`/applicant/edit/${emp.id}`)}
                      >
                        <i className="bi bi-pencil-fill"></i>
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(emp.id!)}
                      >
                        <i className="bi bi-trash-fill"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            total={total}
            perPage={perPage}
            onPageChange={(p) => {
              triggerLoading();
              setPage(p);
            }}
            className="mt-3"
          />
        </>
      )}
    </>
  );
};

export default Employees;
