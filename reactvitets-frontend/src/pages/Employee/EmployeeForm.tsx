import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, FormProvider } from "react-hook-form";

import api from "../../api";
import LoadingPage from "../../components/LoadingPage";
import AddressForm from "../../components/AddressForm";
import type { Employee } from "../../types/employee";

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  /* =========================
     React Hook Form
  ========================= */
  const methods = useForm<Employee>({
    defaultValues: {
      firstname: "",
      middlename: "",
      lastname: "",
      extension: "",
      email: "",
      status: "onboarding",
      address: {
        street: "",
        province: "",
        municipality: "",
        barangay: "",
        zipcode: "",
      },
    },
  });

  const { handleSubmit, reset, register } = methods;

  /* =========================
     Load data for EDIT
  ========================= */
  useEffect(() => {
    if (!isEdit) return;

    setLoading(true);
    api
      .get(`/employees/${id}`)
      .then((res) => {
        const userData: Employee = res.data;

        reset({
          firstname: userData.firstname ?? "",
          middlename: userData.middlename ?? "",
          lastname: userData.lastname ?? "",
          extension: userData.extension ?? "",
          email: userData.email ?? "",
          status: userData.status ?? "onboarding",
          address: userData.address ?? {
            street: "",
            province: "",
            municipality: "",
            barangay: "",
            zipcode: "",
          },
        });
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          alert("You do not have permission to edit this employee");
          navigate("/employees");
        } else if (err.response?.status === 404) {
          alert("Employee not found");
          navigate("/employees");
        }
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, reset]);

  /* =========================
     Submit
  ========================= */
  const onSubmit = async (data: Employee) => {
    setSaving(true);

    const payload = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (typeof value === "object") {
        payload.append(key, JSON.stringify(value)); // address
      } else {
        payload.append(key, value ?? "");
      }
    });

    const request = isEdit
      ? api.post(`/employees/${id}`, payload)
      : api.post("/employees", payload);

    await request.finally(() => setSaving(false));
    navigate("/employees");
  };

  if (loading) return <LoadingPage />;

  return (
    <div className="container-fluid p-4">
      <div className="card shadow-sm">
        <div className="card-header bg-white">
          <h4 className="mb-0">
            {isEdit ? "Edit Employee" : "Add Employee"}
          </h4>
        </div>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="card-body">
            {/* =========================
               BASIC INFO
            ========================= */}
            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <label className="form-label fw-bold">Last Name</label>
                <input
                  className="form-control"
                  autoComplete="off"
                  {...register("lastname", { required: true })}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label fw-bold">First Name</label>
                <input
                  className="form-control"
                  autoComplete="off"
                  {...register("firstname", { required: true })}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label fw-bold">Middle Name</label>
                <input
                  className="form-control"
                  autoComplete="off"
                  {...register("middlename")}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label fw-bold">Extension</label>
                <input
                  className="form-control"
                  autoComplete="off"
                  {...register("extension")}
                />
              </div>
            </div>

            {/* =========================
               ADDRESS FORM
            ========================= */}
            <AddressForm />

            {/* =========================
               ACTIONS
            ========================= */}
            <div className="mt-4">
              <button className="btn btn-primary me-2" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => navigate(-1)}
              >
                Back
              </button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
};

export default EmployeeForm;
