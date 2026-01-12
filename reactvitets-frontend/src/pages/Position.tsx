import api from "../api";
import { useEffect, useState, useCallback, useRef } from "react";
import { useForm, FormProvider } from "react-hook-form";
import type { Position } from "../types/position";
import type { Department } from "../types/department";
import type { Sort } from "../types/sort";
import type { Option } from "../components/FormSelect";
import Pagination from "../components/Pagination";
import TableControls from "../components/TableControls";
import LoadingPage from "../components/LoadingPage";
import PageHeader from "../components/PageHeader";
import Status from "../components/Status";
import FormSelect from "../components/FormSelect";
import FormInput from "../components/FormInput";
import SortIcon from "../components/SortIcon";

type PositionForm = {
  name: string;
  department_id: number | null;
  status: "active" | "inactive";
};

const Positions = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);

  const [sort, setSort] = useState<Sort>({ field: "name", order: "ASC" });

  /* modal state */
  const [modalShow, setModalShow] = useState(false); // Controls whether modal is mounted
  const [modalVisible, setModalVisible] = useState(false); // Controls CSS animation

  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [modalSaving, setModalSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  /* delete modal state */
  const [deleteModalShow, setDeleteModalShow] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deletingDepartment, setDeletingDepartment] = useState<Position | null>(
    null
  );
  const [deleteSaving, setDeleteSaving] = useState(false);

  const statusOptions: Option<PositionForm["status"]>[] = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  // Central React Hook Form instance for modal
  const methods = useForm<PositionForm>({
    mode: "all", // errors appear on blur
    defaultValues: {
      name: "",
      department_id: null,
      status: "active",
    },
  });

  const { control, handleSubmit, reset } = methods;

  const abortControllerRef = useRef<AbortController | null>(null);
  const fetchOnce = useRef(false);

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
      .get("/position", {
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
        setPositions(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => {
        if (err.name !== "CanceledError") {
          if (import.meta.env.DEV) console.error(err);
          setError("Failed to load positions");
        }
      })
      .finally(() => {
        setLoading(false);
        setInitialLoad(false);
      });
  }, [page, perPage, search, sort]);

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

  useEffect(() => {
    if (fetchOnce.current) return; // prevent double fetch
    fetchOnce.current = true;
    const fetchDepartments = async () => {
      try {
        const res = await api.get("/department");

        // Ensure we always store an array
        const data: Department[] = Array.isArray(res.data.data)
          ? res.data.data
          : [];
        setDepartments(data);
      } catch (err) {
        if (import.meta.env.DEV)
          console.error("Failed to load departments:", err);
        setDepartments([]);
      } 
    };

    fetchDepartments();
  }, []);

  const departmentOptions: Option<number>[] = departments.map((dep) => ({
    label: dep.name,
    value: dep.id,
  }));

  /* Open Add/Edit Modal */
  const openAddModal = () => {
    setEditingPosition(null);
    reset({
      name: "",
      department_id: null,
      status: "active",
    });
    setModalError(null);

    setModalShow(true); // mount modal
    setTimeout(() => setModalVisible(true), 10); // trigger fade-in
  };

  const openEditModal = (dept: Position) => {
    setEditingPosition(dept);
    reset({
      name: dept.name,
      department_id: dept.department_id,
      status: dept.status as "active" | "inactive",
    });
    setModalError(null);

    setModalShow(true);
    setTimeout(() => setModalVisible(true), 10);
  };

  const closeModal = () => {
    setModalVisible(false); // start fade-out
    setTimeout(() => setModalShow(false), 300); // remove from DOM after animation
  };

  /* Save position */
  const onSubmit = async (data: PositionForm) => {
    triggerLoading();
    setModalSaving(true);
    setModalError(null);
    try {
      if (editingPosition) {
        await api.put(`/position/${editingPosition.id}`, data);
      } else {
        await api.post("/position", data);
      }
      setModalShow(false);
      fetchData();
    } catch (err: unknown) {
      if (import.meta.env.DEV) console.error(err);

      if (err instanceof Error) {
        setModalError(err.message);
      } else {
        setModalError("Failed to save position. Please try again.");
      }
    } finally {
      setModalSaving(false);
    }
  };

  /* Delete */
  const openDeleteModal = (dept: Position) => {
    setDeletingDepartment(dept);
    setDeleteModalShow(true);
    setTimeout(() => setDeleteModalVisible(true), 10);
  };

  const closeDeleteModal = () => {
    setDeleteModalVisible(false);
    setTimeout(() => setDeleteModalShow(false), 300);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingDepartment) return;

    setDeleteSaving(true);
    try {
      await api.delete(`/delete/${deletingDepartment.id}`);
      setDeleteModalShow(false);
      fetchData();
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      alert("Failed to delete position");
    } finally {
      setDeleteSaving(false);
    }
  };

  useEffect(() => {
    if (modalShow) {
      const timer = setTimeout(() => setModalVisible(true), 10); // small delay
      return () => clearTimeout(timer);
    } else {
      setModalVisible(false);
    }
  }, [modalShow]);

  useEffect(() => {
    if (deleteModalShow) {
      const timer = setTimeout(() => setDeleteModalVisible(true), 10);
      return () => clearTimeout(timer);
    } else {
      setDeleteModalVisible(false);
    }
  }, [deleteModalShow]);

  return (
    <>
      <PageHeader
        title="Positions"
        buttonLabel="Add Position"
        buttonType="add"
        onButtonClick={openAddModal}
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
      ) : positions.length === 0 ? (
        <p className="text-center">No position found</p>
      ) : (
        <>
          <div className="table-responsive table-wrapper">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th onClick={() => handleSort("name")}>
                    Name <SortIcon field="name" sort={sort} />
                  </th>
                  <th onClick={() => handleSort("department")}>
                    Department <SortIcon field="department" sort={sort} />
                  </th>
                  <th onClick={() => handleSort("status")}>
                    Status <SortIcon field="status" sort={sort} />
                  </th>
                  <th className="text-end pe-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {positions.map((value) => (
                  <tr key={value.id}>
                    <td>{value.name}</td>
                    <td>{value.department_name}</td>
                    <td>
                      <Status status={value.status} />
                    </td>
                    <td className="text-end pe-3 action">
                      <button
                        className="btn btn-sm btn-primary me-2"
                        onClick={() => openEditModal(value)}
                      >
                        <i className="bi bi-pencil-fill"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => openDeleteModal(value)}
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

      {/* Add/Edit Modal */}
      {modalShow && (
        <>
          <div
            className={`modal-backdrop-custom ${modalVisible ? "visible" : ""}`}
          ></div>
          <div
            className={`modal custom-fade ${modalVisible ? "visible" : ""}`}
            tabIndex={-1}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    {editingPosition ? "Edit Department" : "Add Department"}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeModal}
                  ></button>
                </div>
                <FormProvider {...methods}>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="modal-body">
                      {modalError && (
                        <p className="text-danger">{modalError}</p>
                      )}
                      <div className="mb-3">
                        <FormInput<PositionForm>
                          name="name"
                          label="Name"
                          required="Name is required"
                        />
                      </div>
                      <div className="mb-3">
                        <FormSelect<PositionForm, number>
                          name="department_id"
                          label="Department"
                          control={control}
                          options={departmentOptions}
                          placeholder={
                            loading
                              ? "Loading departments..."
                              : "Select department"
                          }
                          disabled={loading}
                          rules={{ required: "Department is required" }}
                        />
                      </div>
                      <div className="mb-3">
                        <FormSelect
                          name="status"
                          label="Status"
                          control={control}
                          options={statusOptions}
                        />
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={closeModal}
                        disabled={modalSaving}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={modalSaving}
                      >
                        {modalSaving ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </form>
                </FormProvider>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Delete Modal */}
      {deleteModalShow && deletingDepartment && (
        <>
          <div
            className={`modal-backdrop-custom ${
              deleteModalVisible ? "visible" : ""
            }`}
          ></div>
          <div
            className={`modal custom-fade ${
              deleteModalVisible ? "visible" : ""
            }`}
            tabIndex={-1}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Delete Position</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeDeleteModal}
                  ></button>
                </div>
                <div className="modal-body">
                  <p>
                    Are you sure you want to delete{" "}
                    <strong>{deletingDepartment.name}</strong>?
                  </p>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeDeleteModal}
                    disabled={deleteSaving}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={handleDeleteConfirm}
                    disabled={deleteSaving}
                  >
                    {deleteSaving ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Positions;
