import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, FormProvider, type FieldErrors } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import "react-datepicker/dist/react-datepicker.css";

import api from "../../api";
import LoadingPage from "../../components/LoadingPage";
import type { Employee } from "../../types/employee";
import PageHeader from "../../components/PageHeader";
import Tabs from "../../components/Employee/Tabs";
import PersonalDataTab from "../../components/Employee/PersonalData";
import WorkDetailsTab from "../../components/Employee/WokDetails";
import SavingModal from "../../components/SavingModal";

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("pd");

  // Map form fields to tabs
  const tabFields: Record<string, (keyof Employee)[]> = {
    pd: ["firstname", "lastname", "email"],
    wd: ["department_id", "position_id"],
  };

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
      department_id: null,
      position_id: null,
    },
    shouldUnregister: false, // keeps hidden tab fields registered
    mode: "onSubmit", // validate only on submit
  });

  const { reset, handleSubmit, formState, trigger } = methods;

  // =========================
  // Load data for EDIT
  // =========================
  useEffect(() => {
    if (!isEdit) return;

    setLoading(true);
    api
      .get(`/employees/${id}`)
      .then((res) => {
        const userData: Employee = res.data;
        const normalizedData: Employee = {
          ...userData,
          department_id: userData.department_id
            ? Number(userData.department_id)
            : null,
          position_id: userData.position_id
            ? Number(userData.position_id)
            : null,
        };
        reset({
          firstname: normalizedData.firstname ?? "",
          middlename: normalizedData.middlename ?? "",
          lastname: normalizedData.lastname ?? "",
          extension: normalizedData.extension ?? "",
          email: normalizedData.email ?? "",
          status: normalizedData.status ?? "onboarding",
          address: normalizedData.address ?? {
            street: "",
            province: "",
            municipality: "",
            barangay: "",
            zipcode: "",
          },
          gender: normalizedData.gender ?? "male",
          birthdate: normalizedData.birthdate ?? "",
          birthplace: normalizedData.birthplace ?? "",
          civil_status: normalizedData.civil_status ?? "",
          contact: normalizedData.contact ?? "",
          department_id: normalizedData.department_id,
          position_id: normalizedData.position_id,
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

  // =========================
  // Helper: append FormData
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

  // =========================
  // Submit
  // =========================
 const onSubmitHandler: SubmitHandler<Employee> = async (data) => {
  console.log("Form data:", data); // all valid fields

  setSaving(true);
  const payload = new FormData();
  appendFormData(payload, data);

  try {
    if (isEdit) {
      await api.put(`/employees/${id}`, payload, {
        headers: { "Content-Type": "application/json" },
      });
    } else {
      await api.post("/employees", payload, {
        headers: { "Content-Type": "application/json" },
      });
    }
    navigate(`/employee/edit/${id}`);
  } finally {
    setSaving(false);
  }
};

const onErrorHandler = (errors: FieldErrors<Employee>) => {
  console.log("Validation errors:", errors);

  // switch to first tab with error
  for (const [tab, fields] of Object.entries(tabFields)) {
    for (const field of fields) {
      if (errors[field]) {
        setActiveTab(tab);
        return;
      }
    }
  }
};

  if (loading) return <LoadingPage />;
  if (saving) return <SavingModal show={saving} message="Saving employee..." />;

  return (
    <>
      <PageHeader
        title={isEdit ? "Edit Employee" : "Add Employee"}
        showButton={false}
      />

      <div className="card shadow-sm">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmitHandler, onErrorHandler)} className="card-body">
            {/* TABS */}
            <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
          
            {/* TAB CONTENT */}
            <div style={{ display: activeTab === "pd" ? "block" : "none" }}>
              <PersonalDataTab />
            </div>
            <div style={{ display: activeTab === "wd" ? "block" : "none" }}>
              <WorkDetailsTab />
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
