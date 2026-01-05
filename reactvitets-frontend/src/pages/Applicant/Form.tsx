import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, FormProvider } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import "react-datepicker/dist/react-datepicker.css";

import api from "../../api";
import LoadingPage from "../../components/LoadingPage";
import FormAddress from "../../components/FormAddress";
import type { Employee } from "../../types/employee";
import FormSelect from "../../components/FormSelect";
import { FormDatePicker } from "../../components/FormDatePicker";
import type { Option } from "../../components/FormSelect";
import PageHeader from "../../components/PageHeader";

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // =========================
  // React Hook Form
  // =========================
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
      gender: "male",
      birthdate: "",
      birthplace: "",
      civil_status: "single",
      contact: "",
    },
  });

  const { handleSubmit, reset, register, control } = methods;

  interface FormSelectAcceptableValues {
    gender: "male" | "female" | "other";
    civilStatus: "married" | "widowed" | "single";
    employeeStatus: "onboarding" | "hired" | "terminated" | "resigned";
    //departmentId: number;
  }

  const genderOptions: Option<FormSelectAcceptableValues["gender"]>[] = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
  ];
  const civilStatusOptions: Option<
    FormSelectAcceptableValues["civilStatus"]
  >[] = [
    { value: "single", label: "Single" },
    { value: "married", label: "Married" },
    { value: "widowed", label: "Widowed" },
  ];
  const employeeStatusOptions: Option<
    FormSelectAcceptableValues["employeeStatus"]
  >[] = [
    { value: "onboarding", label: "Onboarding" },
    { value: "hired", label: "Hired" },
  ];

  // =========================
  // Load data for EDIT
  // =========================
  useEffect(() => {
    if (!isEdit) return;

    setLoading(true);
    api
      .get(`/applicant/${id}`)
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
          gender: userData.gender ?? "male",
          birthdate: userData.birthdate ?? "",
          birthplace: userData.birthplace ?? "",
          civil_status: userData.civil_status ?? "",
          contact: userData.contact ?? "",
        });
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          alert("You do not have permission to edit this employee");
          navigate("/applicant");
        } else if (err.response?.status === 404) {
          alert("Employee not found");
          navigate("/applicant");
        }
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, reset]);

  // =========================
  // Submit
  // =========================
  function appendFormData(formData: FormData, data: Employee) {
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (typeof value === "object") {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      } else {
        formData.append(key, "");
      }
    });
  }

  const onSubmit: SubmitHandler<Employee> = async (data) => {
    setSaving(true);
    const payload = new FormData();
    appendFormData(payload, data);

    try {
      if (isEdit) {
        await api.put(`/applicant/${id}`, payload, {
          headers: { "Content-Type": "application/json" },
        });
      } else {
        await api.post("/applicant", payload, {
          headers: { "Content-Type": "application/json" },
        });
      }
      navigate("/applicant");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingPage />;

  return (
    <>
      <PageHeader
        title={isEdit ? "Edit Applicant" : "Add Applicant"}
        showButton={false}
      />
      <div className="card shadow-sm">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="card-body">
            <div className="row g-3 mb-3">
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

            <FormAddress />

            <div className="row g-3">
              <div className="col-md-3">
                <FormSelect<Employee, FormSelectAcceptableValues["gender"]>
                  name="gender"
                  label="Gender"
                  control={control}
                  options={genderOptions}
                  rules={{ required: "Gender is required" }}
                />
              </div>

              <div className="col-md-3">
                <FormDatePicker
                  name="birthdate"
                  control={control}
                  label="Birthdate"
                  required
                />
              </div>
              <div className="col-md-5">
                <label className="form-label fw-bold">Birthplace</label>
                <input
                  className="form-control"
                  autoComplete="off"
                  {...register("birthplace", { required: true })}
                />
              </div>
            </div>
            <div className="row g-3">
              <div className="col-md-3">
                <FormSelect<Employee, FormSelectAcceptableValues["civilStatus"]>
                  name="civil_status"
                  label="Civil Status"
                  control={control}
                  options={civilStatusOptions}
                  rules={{ required: "Civil Status is required" }}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-bold">Contact</label>
                <input
                  className="form-control"
                  autoComplete="off"
                  type="text"
                  {...register("contact", { required: true })}
                />
              </div>
              <div className="col-md-5">
                <label className="form-label fw-bold">Email</label>
                <input
                  className="form-control"
                  autoComplete="off"
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Invalid email address",
                    },
                  })}
                />
              </div>
            </div>
            {isEdit && (
              <div className="row g-3">
                <div className="col-md-3">
                  <FormSelect<
                    Employee,
                    FormSelectAcceptableValues["employeeStatus"]
                  >
                    name="status"
                    label="Employment Status"
                    control={control}
                    options={employeeStatusOptions}
                    rules={{ required: "Employment Status is required" }}
                  />
                </div>
              </div>
            )}

            {/* ACTIONS */}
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
    </>
  );
};

export default EmployeeForm;
