import { useEffect, useState, useCallback, useRef } from "react";
import api from "../../api";
import type { Employee } from "../../types/employee";
import { formatFullname } from "../../types/utils";
import EmployeeStatus from "../../components/EmployeeStatus";
import { useNavigate } from "react-router-dom";
import Pagination from "../../components/Pagination";
import TableControls from "../../components/TableControls";
import LoadingPage from "../../components/LoadingPage";
import PageHeader from "../../components/PageHeader";
interface Sort {
  field: string;
  order: "ASC" | "DESC";
}

const Employees = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);

  const [sort, setSort] = useState<Sort>({ field: "id", order: "ASC" });

  const abortControllerRef = useRef<AbortController | null>(null);
  const navigate = useNavigate();

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    api
      .get("/employees", {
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
        setEmployees(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => {
        if (err.name !== "CanceledError") {
          console.error(err);
          setError("Failed to load employees");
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

  const handleAdd = () => navigate("/employee/create");

  const handleDelete = (id: number) => {
    if (!window.confirm("Delete this employee?")) return;

    api.delete(`/delete/${id}`).then(fetchData);
  };

  return (
    <div className="container table-container ps-2 pe-2 ms-0 me-0 mt-2">
      <PageHeader
        title="Employee List"
        buttonLabel="+ Add Employee"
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
          setPerPage(value);
          setPage(1);
        }}
      />

      {/* Table */}
      {loading || initialLoad ? (
        <LoadingPage />
      ) : error ? (
        <p className="text-danger">{error}</p>
      ) : employees.length === 0 ? (
        <p className="text-center">No employees found</p>
      ) : (
        <>
          <div className="table-responsive table-wrapper">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th onClick={() => handleSort("id")}>ID</th>
                  <th onClick={() => handleSort("name")}>Name</th>
                  <th onClick={() => handleSort("email")}>Email</th>
                  <th onClick={() => handleSort("status")}>Status</th>
                  <th onClick={() => handleSort("created_at")}>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.id}</td>
                    <td>{formatFullname(emp, "last_first_middle")}</td>
                    <td>{emp.email}</td>
                    <td>
                      <EmployeeStatus status={emp.status} />
                    </td>
                    <td></td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary me-2"
                        onClick={() => navigate(`/employee/edit/${emp.id}`)}
                      >
                        <i className="bi bi-pencil-square"></i>
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(emp.id!)}
                      >
                        Delete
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
            onPageChange={(p) => setPage(p)}
            className="mt-3"
          />
        </>
      )}
    </div>
  );
};

export default Employees;
