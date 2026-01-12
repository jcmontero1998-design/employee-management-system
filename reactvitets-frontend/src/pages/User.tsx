import api from "../api";
import { useEffect, useState, useCallback, useRef } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { formatFullname } from "../types/utils";
import type { Permission, PermissionResponse } from "../types/permission";
import type { User } from "../types/user";
import type { Sort } from "../types/sort";
import type { Option } from "../components/FormSelect";
import Pagination from "../components/Pagination";
import TableControls from "../components/TableControls";
import LoadingPage from "../components/LoadingPage";
import PageHeader from "../components/PageHeader";
import FormInput from "../components/FormInput";
import FormSelect from "../components/FormSelect";
import SortIcon from "../components/SortIcon";

type LoginPayload = {
  email: string;
  password?: string;
  user_group_id: number;
};

type UserForm = {
  email: string;
  password: string;
  confirmPassword: string;
  user_group_id: number;
};

const Users = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);
  const [permission, setPermission] = useState<Permission[]>([]);

  // Central React Hook Form instance for modal
  const methods = useForm<UserForm>({
    mode: "all", // errors appear on blur
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const {
    handleSubmit,
    reset,
    register,
    watch,
    formState: { errors },
    control,
  } = methods;

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);

  const [sort, setSort] = useState<Sort>({ field: "name", order: "ASC" });

  /* modal state */
  const [modalShow, setModalShow] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [modalSaving, setModalSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const fetchOnce = useRef(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (fetchOnce.current) return; // prevent double fetch
    fetchOnce.current = true;
    const fetchPermissions = async () => {
      try {
        const res = await api.get<PermissionResponse>("/permission", {
          params: {
            status: "active",
          },
        });

        // Now res.data.data exists
        const permission = Array.isArray(res.data.data) ? res.data.data : [];

        setPermission(permission);
      } catch (err) {
        if (import.meta.env.DEV)
          console.error("Failed to load permission:", err);
        setPermission([]);
      } 
    };

    fetchPermissions();
  }, []);

  const permissionOptions: Option<number>[] = permission.map((val) => ({
    label: val.name,
    value: val.id ?? 0, // fallback to 0 if undefined
  }));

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
      .get("/user", {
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
        setUsers(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => {
        if (err.name !== "CanceledError") {
          if (import.meta.env.DEV) console.error(err);
          setError("Failed to load users");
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

  /* Open Edit Modal */
  const openEditModal = (user: User) => {
    setEditingUser(user);
    reset({ email: user.email });
    setModalError(null);
    setModalShow(true);
    setTimeout(() => setModalVisible(true), 10);
  };

  const closeModal = () => {
    setModalVisible(false);
    setTimeout(() => setModalShow(false), 300);
  };

  const onSubmit = async (data: UserForm) => {
    triggerLoading();
    setModalSaving(true);
    setModalError(null);

    try {
      if (editingUser) {
        const payload: LoginPayload = {
          email: data.email,
          user_group_id: data.user_group_id,
        };
        if (data.password && data.password.trim() !== "") {
          payload.password = data.password;
        }

        await api.put(`/updateUser/${editingUser.id}`, payload);
      } else {
        setModalError("No User Data");
        return;
      }
      setModalShow(false); // close modal after save
      fetchData();
    } catch (err: unknown) {
      if (import.meta.env.DEV) console.error(err);
      setModalError("Failed to save user");
      setModalSaving(false);
      fetchData();
    } finally {
      setModalSaving(false);
    }
  };

  useEffect(() => {
    if (modalShow) {
      const timer = setTimeout(() => setModalVisible(true), 10);
      return () => clearTimeout(timer);
    } else setModalVisible(false);
  }, [modalShow]);

  return (
    <>
      <PageHeader title="Users" buttonLabel="Users" showButton={false} />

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
      ) : users.length === 0 ? (
        <p className="text-center">No users found</p>
      ) : (
        <div className="table-responsive table-wrapper">
          <table className="table mb-0">
            <thead>
              <tr>
                <th onClick={() => handleSort("name")}>
                  Name <SortIcon field="name" sort={sort} />
                </th>
                <th onClick={() => handleSort("email")}>
                  Email <SortIcon field="email" sort={sort} />
                </th>
                <th onClick={() => handleSort("permission")}>
                  Permission <SortIcon field="permission" sort={sort} />
                </th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{formatFullname(user, "last_first_middle")}</td>
                  <td>{user.email}</td>
                  <td>{user.permission_name}</td>
                  <td className="text-end pe-3 action">
                    <button
                      className="btn btn-sm btn-primary me-2"
                      onClick={() => openEditModal(user)}
                    >
                      <i className="bi bi-pencil-fill"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
        </div>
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
                    {editingUser ? "Edit Users" : "Add Users"}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeModal}
                  ></button>
                </div>

                {/* Wrap form in FormProvider */}
                <FormProvider {...methods}>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="modal-body">
                      {modalError && (
                        <p className="text-danger">{modalError}</p>
                      )}

                      <div className="col-md-8 mb-2">
                        <label className="form-label fw-bold">Email</label>
                        <input
                          className={`form-control ${
                            errors.email ? "is-invalid" : ""
                          }`}
                          autoComplete="new-email"
                          placeholder="Email"
                          type="email"
                          {...register("email", {
                            required: "Email is required",
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: "Invalid email address",
                            },
                          })}
                        />
                        {errors.email && (
                          <small className="text-danger">
                            {errors.email.message}
                          </small>
                        )}
                      </div>

                      <div className="col-md-8 mb-2">
                        <FormSelect<UserForm, number>
                          name="user_group_id"
                          label="User Permission"
                          control={control}
                          options={permissionOptions}
                          placeholder={
                            loading
                              ? "Loading permissions..."
                              : "Select permission"
                          }
                          disabled={loading}
                          rules={{ required: "Permission is required" }}
                        />
                      </div>

                      <div className="col-md-8 mb-2">
                        <FormInput<UserForm>
                          name="password"
                          label="Password"
                          type="password"
                          autocomplete="new-password"
                          placeholder="Leave blank if not changing"
                        />
                      </div>

                      <div className="col-md-8 mb-2">
                        <FormInput<UserForm>
                          name="confirmPassword"
                          label="Confirm Password"
                          type="password"
                          autocomplete="new-password"
                          placeholder="Leave blank if not changing"
                          rules={{
                            validate: (value) => {
                              const password = watch("password");
                              if (password && value !== password)
                                return "Passwords do not match";
                              return true;
                            },
                          }}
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
    </>
  );
};

export default Users;
