import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, FormProvider } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import "react-datepicker/dist/react-datepicker.css";

import api from "../../api";
import LoadingPage from "../../components/LoadingPage";
import type { Employee } from "../../types/employee";
import PageHeader from "../../components/PageHeader";
import Tabs from "../../components/Employee/Tabs";
import PersonalDataTab from "../../components/Employee/PersonalData";

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("pd");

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

  const { handleSubmit, reset } = methods;

 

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
          navigate("/employees");
        } else if (err.response?.status === 404) {
          alert("Employee not found");
          navigate("/employees");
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
        await api.put(`/employees/${id}`, payload, {
          headers: { "Content-Type": "application/json" },
        });
      } else {
        await api.post("/employees", payload, {
          headers: { "Content-Type": "application/json" },
        });
      }
      navigate("/employee");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingPage />;

  return (
    <>
      <PageHeader
        title={isEdit ? "Edit Employee" : "Add Employee"}
        showButton={false}
      />

      <div className="card shadow-sm">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="card-body">
            {/* TABS */}
            <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* TAB CONTENT */}
            {activeTab === "pd" && <PersonalDataTab />}
            {/*  {activeTab === "eb" && <EmploymentBackgroundTab />}
    {activeTab === "wd" && <WorkDetailsTab />} */}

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
