import api from "../api";
import "react-datepicker/dist/react-datepicker.css";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, FormProvider } from "react-hook-form";
import type { Profile } from "../types/profile";
import type { SubmitHandler } from "react-hook-form";
import LoadingPage from "../components/LoadingPage";
import PageHeader from "../components/PageHeader";
import SavingModal from "../components/SavingModal";
import FormInput from "../components/FormInput";

const UserProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<Profile | null>(null);
  const fetchOnce = useRef(false);

  // =========================
  // React Hook Form
  // =========================
  const methods = useForm<Profile>({
    defaultValues: {
      email: "",
    },
  });

  const {
    handleSubmit,
    reset,
    register,
    watch,
    formState: { errors },
  } = methods;

  useEffect(() => {
    if (fetchOnce.current) return; // prevent double fetch
    fetchOnce.current = true;
    setLoading(true);
    api
      .get(`/me`, { withCredentials: true })
      .then((res) => {
        const userData: Profile = res.data;
        setUser(userData);
        reset({
          email: userData.email ?? "",
        });
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          alert("You do not have permission to edit this employee");
          navigate("/profile");
        } else if (err.response?.status === 404) {
          alert("Data not found");
          navigate("/profile");
        }
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [navigate, reset]);

  // =========================
  // Submit
  // =========================

  const onSubmit: SubmitHandler<Profile> = async (data) => {
    if (!user) return; // safety check
    setSaving(true);
    try {
      await api.put(`/updateUser`, data, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true, // send cookies
      });
      navigate(`/profile`);
      reset();
    } catch (error) {
      if (import.meta.env.DEV) console.log("Update failed:", error);
      reset();
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingPage />;
  if (saving)
    return <SavingModal show={saving} message="Saving user profile..." />;

  return (
    <>
      <PageHeader title={"User Profile"} showButton={false} />
      <div className="card shadow-sm">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="card-body">
            <div className="col-md-4 mb-2">
              <label className="form-label fw-bold">Email</label>
              <input
                className="form-control"
                autoComplete="new-email"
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
                <small className="text-danger">{errors.email.message}</small>
              )}
            </div>

            <div className="col-md-4 mb-2">
              <FormInput<Profile>
                name="password"
                label="Password"
                type="password"
                autocomplete="new-password"
                placeholder="Leave blank if not changing"
              />
            </div>

            <div className="col-md-4 mb-2">
              <FormInput<Profile>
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

            {/* ACTIONS */}
            <div className="mt-4">
              <button className="btn btn-primary me-2" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </FormProvider>
      </div>
    </>
  );
};

export default UserProfile;
