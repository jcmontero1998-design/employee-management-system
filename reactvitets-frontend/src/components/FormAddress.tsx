import { useState, useEffect } from "react";
import Select from "react-select";
import { Controller, useFormContext } from "react-hook-form";

import { useProvinces, useCities, useBarangays } from "../hooks/usePSGC";
import { mapToSelectOptions } from "../utils/psgcMapper";
import { useDebounce } from "../hooks/useDebounce";
import zipData from "../data/ph-zip-codes.json";
import type { Employee } from "../types/employee";

const AddressForm = () => {
  const {
    control,
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<Employee>();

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

  useEffect(() => {
    if (!provinceCode || !cityCode) return;

    // get province and municipality names
    const provinceObj = provinceOptions.find((p) => p.value === provinceCode);
    const cityObj = cityOptions.find((c) => c.value === cityCode);

    if (!provinceObj || !cityObj) return;

    // Build search string as in ZIP JSON: "PH - Province City"
    const searchArea = `PH - ${provinceObj.label} ${cityObj.label}`;

    const zipEntry = zipData.find(
      (z) => z.area.toLowerCase() === searchArea.toLowerCase()
    );

    setValue("address.zipcode", zipEntry?.zip || "");
  }, [provinceCode, cityCode, provinceOptions, cityOptions, setValue]);

  return (
    <div className="address-div">
      <h6 className="mb-1">Address Information</h6>

      <div className="row">
        {/* STREET */}
        <div className="col-md-3">
          <div className="mb-3">
            <label className="form-label fw-bold">Street</label>
            <input
  className="form-control"
  {...register("address.street", { required: "Street is required" })}
/>
{errors.address?.street && (
  <small className="text-danger">{errors.address.street.message}</small>
)}
          </div>
        </div>
        {/* PROVINCE */}
        <div className="col-md-2">
          <div className="mb-3">
            <label className="form-label fw-bold">Province</label>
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
        </div>
        {/* MUNICIPALITY */}
        <div className="col-md-2">
          <div className="mb-3">
            <label className="form-label fw-bold">Municipality / City</label>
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
        </div>
        {/* BARANGAY */}
        <div className="col-md-2">
          <div className="mb-3">
            <label className="form-label fw-bold">Barangay</label>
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
        </div>
        {/* ZIP CODE */}
        <div className="col-md-2">
          <div className="mb-2">
            <label className="form-label fw-bold">Zip Code</label>
            <input
              className="form-control"
              disabled
              {...register("address.zipcode", {
                required: true,
                pattern: /^\d{4}$/,
              })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressForm;
