import "react-datepicker/dist/react-datepicker.css";

import { useFormContext } from "react-hook-form";
import FormAddress from "../FormAddress";
import type { Employee } from "../../types/employee";
import FormSelect from "../FormSelect";
import { FormDatePicker } from "../FormDatePicker";
import type { Option } from "../FormSelect";

export default function PersonalDataTab() {
  const { register, control } = useFormContext<Employee>();

  interface FormSelectAcceptableValues {
    gender: "male" | "female" | "other";
    civilStatus: "married" | "widowed" | "single";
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

  return (
    <>
      <div className="row g-3 mb-3">
        <div className="col-md-3">
          <label className="form-label fw-bold">Last Name</label>
          <input className="form-control" {...register("lastname")} />
        </div>

        <div className="col-md-3">
          <label className="form-label fw-bold">First Name</label>
          <input className="form-control" {...register("firstname")} />
        </div>

        <div className="col-md-3">
          <label className="form-label fw-bold">Middle Name</label>
          <input className="form-control" {...register("middlename")} />
        </div>

        <div className="col-md-3">
          <label className="form-label fw-bold">Extension</label>
          <input className="form-control" {...register("extension")} />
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
    </>
  );
}
