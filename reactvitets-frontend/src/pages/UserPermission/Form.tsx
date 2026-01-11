import api from "../../api";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../../styles/Permission.css";
import { useState, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { PermissionSections } from "../../utils/permission";
import { useNavigate, useParams } from "react-router-dom";
import type { Permission } from "../../types/permission";
import type { Option } from "../../components/FormSelect";
import PermissionSection from "../../components/UserPermission/Section";
import PageHeader from "../../components/PageHeader";
import LoadingPage from "../../components/LoadingPage";
import FormInput from "../../components/FormInput";
import FormSelect from "../../components/FormSelect";

const statusOptions: Option<Permission["status"]>[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const UserPermissionForm = () => {
  const [permissions, setPermissions] = useState<string[]>([]);
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  const methods = useForm<Permission>({
    defaultValues: {
      name: "",
      permissions: [],
      status: "active",
    },
    mode: "all", // validate only on submit
  });

  const { handleSubmit, reset, control } = methods;

  // Load existing permissions if editing
  useEffect(() => {
    if (!isEdit) return;

    const fetchPermissions = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/permission/${id}`);
        const permissionsData = res.data;
        if (permissionsData) {
          if (permissionsData.permissions) {
            setPermissions(
              Array.isArray(res.data.permissions)
                ? res.data.permissions
                : JSON.parse(res.data.permissions)
            );
          }
          reset({ name: permissionsData.name, status: permissionsData.status });
        }
      } catch (err) {
        if (import.meta.env.DEV) console.error("Failed to fetch permissions", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPermissions();
  }, [id, isEdit, reset]);

  // Group permissions by entity for display
  const groupedPermissions = permissions.reduce<Record<string, string[]>>(
    (acc, perm) => {
      const match = perm.match(/(create|update|view|delete)(.+)/i);
      if (!match) return acc;

      const [, , entity] = match; // ignore action here
      if (!acc[entity]) acc[entity] = [];
      acc[entity].push(perm);
      return acc;
    },
    {}
  );

  // Submit handler
  const onSubmitHandler = async (data: Permission) => {
    setSaving(true);

    try {
      const payload = {
        name: data.name,
        permissions: permissions, // array of selected permissions
        status: data.status,
      };

      if (isEdit) {
        // Update existing user permissions
        await api.put(`/permission/${id}`, payload, {
          headers: { "Content-Type": "application/json" },
        });
      } else {
        // Create new permissions
        await api.post("/permission", payload, {
          headers: { "Content-Type": "application/json" },
        });
      }
      navigate("/userpermission"); // redirect after success
    } catch (err) {
      if (import.meta.env.DEV) console.error("Failed to save permissions", err);
      alert("Failed to save permissions. Check console for details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingPage />;

  return (
    <>
      <PageHeader
        title={isEdit ? "Edit Permission" : "Add Permission"}
        showButton={false}
      />
      <div className="card shadow-sm">
        <FormProvider {...methods}>
          <form className="card-body" onSubmit={handleSubmit(onSubmitHandler)}>
            <FormInput<Permission>
              name="name"
              label="Name"
              required="Name is required"
            />
            <div>
              {Object.entries(PermissionSections).map(([title, groups]) => (
                <PermissionSection
                  key={title}
                  title={title}
                  groups={groups}
                  permissions={permissions}
                  setPermissions={setPermissions}
                />
              ))}
            </div>

            

            <div className="mt-4">
              <h5>Selected Permissions</h5>
              {Object.keys(groupedPermissions).length > 0 ? (
                <ul className="list-group list-group-flush">
                  {Object.entries(groupedPermissions).map(([entity, perms]) => (
                    <li key={entity} className="list-group-item">
                      <strong>{entity}:</strong> {perms.join(", ")}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No permissions selected.</p>
              )}
            </div>

            <div className="col-12 col-md-4 mt-3">
              <FormSelect<Permission, Permission["status"]>
              name="status"
              label="Permissions Status"
              control={control}
              options={statusOptions}
              rules={{ required: "Status is required" }}
            />
            </div>

            {/* ACTIONS */}
            <div className="mt-4">
              <button
                type="submit"
                className="btn btn-primary me-2"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => navigate("/userpermission")}
              >
                Back
              </button>
            </div>
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default UserPermissionForm;
