import type { Control, FieldValues, Path } from "react-hook-form";
import { Controller } from "react-hook-form";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

interface FormDatePickerProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label: string;
  required?: boolean;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
}

export const FormDatePicker = <T extends FieldValues>({
  name,
  control,
  label,
  required = false,
  placeholder,
  minDate,
  maxDate,
}: FormDatePickerProps<T>) => {
  return (
    <>
      <label className="form-label fw-bold">{label}</label>

      <Controller
        name={name}
        control={control}
        rules={{ required: required ? `${label} is required` : false }}
        render={({ field, fieldState }) => {
          const selectedDate =
            field.value && !isNaN(new Date(field.value).getTime())
              ? new Date(field.value)
              : null;

          return (
            <>
              <DatePicker
                className="form-control"
                placeholderText={placeholder || `Select ${label.toLowerCase()}`}
                selected={selectedDate}
                onChange={(date: Date | null) =>
                  field.onChange(
                    date ? date.toISOString().slice(0, 10) : null
                  )
                }
                showMonthDropdown
                showYearDropdown
                dropdownMode="select"
                minDate={minDate}
                maxDate={maxDate}
              />

              {fieldState.error && (
                <small className="text-danger">
                  {fieldState.error.message}
                </small>
              )}
            </>
          );
        }}
      />
    </>
  );
};



