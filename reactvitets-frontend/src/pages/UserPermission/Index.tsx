import api from "../../api";
import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import type { Sort } from "../../types/sort";
import type { Permission } from "../../types/permission";
import Pagination from "../../components/Pagination";
import TableControls from "../../components/TableControls";
import LoadingPage from "../../components/LoadingPage";
import PageHeader from "../../components/PageHeader";
import Status from "../../components/Status";
import SortIcon from "../../components/SortIcon";

const UserPermission = () => {
  const [permission, setPermission] = useState<Permission[]>([]);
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
      .get("/permission", {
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
        setPermission(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => {
        if (err.name !== "CanceledError") {
          if (import.meta.env.DEV) console.error(err);
          setError("Failed to load permission");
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

  const handleAdd = () => navigate("/userpermission/create");

  return (
    <>
      <PageHeader
        title="User Permission"
        buttonLabel="Add Permission"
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
      ) : permission.length === 0 ? (
        <p className="text-center">No permission found</p>
      ) : (
        <>
          <div className="table-responsive table-wrapper">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th onClick={() => handleSort("name")}>
                    Permission Name <SortIcon field="name" sort={sort} />
                  </th>
                  <th onClick={() => handleSort("status")}>
                    Status <SortIcon field="status" sort={sort} />
                  </th>
                  <th className="text-end pe-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {permission.map((data) => (
                  <tr key={data.id}>
                    <td>{data.name}</td>
                    <td>
                      <Status status={data.status} />
                    </td>
                    <td className="text-end pe-3 action">
                      <button
                        className="btn btn-sm btn-primary me-2"
                        onClick={() =>
                          navigate(`/userpermission/edit/${data.id}`)
                        }
                      >
                        <i className="bi bi-pencil-fill"></i>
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

export default UserPermission;
