import { useState } from "react";
import Select from "react-select";
import { Controller, useFormContext } from "react-hook-form";

import { useProvinces, useCities, useBarangays } from "../hooks/usePSGC";
import { mapToSelectOptions } from "../utils/psgcMapper";
import { useDebounce } from "../hooks/useDebounce";

const AddressForm = () => {
  const {
    control,
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const provinceCode = watch("address.province");
  const cityCode = watch("address.municipality");

  const { data: provinces = [] } = useProvinces();
  const { data: cities = [] } = useCities(provinceCode);
  const { data: barangays = [] } = useBarangays(cityCode);

  const provinceOptions = mapToSelectOptions(provinces);
  const cityOptions = mapToSelectOptions(cities);
  const barangayOptions = mapToSelectOptions(barangays);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const filteredBarangays = barangayOptions.filter((b) =>
    b.label.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  return (
    <div className="card p-3 mt-4">
      <h6 className="fw-bold mb-3">Address Information</h6>

      {/* STREET */}
      <div className="mb-3">
        <label className="form-label">Street</label>
        <input
          className="form-control"
          {...register("address.street", { required: true })}
        />
      </div>

      {/* PROVINCE */}
      <div className="mb-3">
        <label className="form-label">Province</label>
        <Controller
          name="address.province"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              {...field}
              options={provinceOptions}
              value={provinceOptions.find((o) => o.value === field.value)}
              onChange={(o) => {
                field.onChange(o?.value || "");
                setValue("address.municipality", "");
                setValue("address.barangay", "");
                setValue("address.zipcode", "");
              }}
              placeholder="Select Province"
              isClearable
            />
          )}
        />
      </div>

      {/* MUNICIPALITY */}
      <div className="mb-3">
        <label className="form-label">Municipality / City</label>
        <Controller
          name="address.municipality"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              {...field}
              options={cityOptions}
              value={cityOptions.find((o) => o.value === field.value)}
              onChange={(o) => field.onChange(o?.value || "")}
              placeholder="Select Municipality"
              isDisabled={!provinceCode}
              isClearable
            />
          )}
        />
      </div>

      {/* BARANGAY */}
      <div className="mb-3">
        <label className="form-label">Barangay</label>
        <Controller
          name="address.barangay"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              {...field}
              options={filteredBarangays}
              value={filteredBarangays.find((o) => o.value === field.value)}
              onInputChange={setSearch}
              placeholder="Search Barangay"
              isDisabled={!cityCode}
              isClearable
            />
          )}
        />
      </div>

      {/* ZIP CODE */}
      <div className="mb-2">
        <label className="form-label">Zip Code</label>
        <input
          className="form-control"
          readOnly
          {...register("address.zipcode", {
            required: true,
            pattern: /^\d{4}$/,
          })}
        />
      </div>
    </div>
  );
};

export default AddressForm;
