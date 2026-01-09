import { Controller } from "react-hook-form";
import type {
  Control,
  FieldValues,
  Path,
  RegisterOptions,
} from "react-hook-form";
import Select from "react-select";
import type { SingleValue } from "react-select";

export interface Option<T = string | number> {
  value: T;
  label: string;
}

interface FormSelectProps<
  TFormValues extends FieldValues,
  TValue = string | number
> {
  name: Path<TFormValues>;
  label?: string;
  control: Control<TFormValues>;
  options: Option<TValue>[];
  placeholder?: string;
  rules?: Omit<
    RegisterOptions<TFormValues, Path<TFormValues>>,
    "setValueAs" | "disabled" | "valueAsNumber" | "valueAsDate"
  >;
  isClearable?: boolean;
  disabled?: boolean;
}

const FormSelect = <TFormValues extends FieldValues, TValue = string | number>({
  name,
  label,
  control,
  options,
  placeholder = "Select...",
  rules = {},
  isClearable = true,
  disabled = false,
}: FormSelectProps<TFormValues, TValue>) => {
  return (
    <div className="mb-3">
      {label && <label className="form-label fw-bold">{label}</label>}
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field, fieldState }) => (
          <>
            <Select<Option<TValue>, false>
              options={options}
              isDisabled={disabled}
              placeholder={placeholder}
              isClearable={isClearable}
              value={options.find((opt) => opt.value === field.value) || null}
              onChange={(option: SingleValue<Option<TValue>>) =>
                field.onChange(option?.value ?? (null as unknown as TValue))
              }
              className={`${fieldState?.error ? "is-invalid" : ""}`}
            />
            {fieldState.error && (
              <small className="text-danger">{fieldState.error.message}</small>
            )}
          </>
        )}
      />
    </div>
  );
};

export default FormSelect;
