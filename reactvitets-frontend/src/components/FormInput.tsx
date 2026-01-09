import {
  type FieldValues,
  type Path,
  useFormContext,
  type FieldError,
  type UseFormRegister,
} from "react-hook-form";

type FormInputProps<T extends FieldValues> = {
  name: Path<T>;
  label: string;
  type?: string;
  required?: boolean | string;
  register?: UseFormRegister<T>;
  errors?: Partial<Record<Path<T>, FieldError>>;
};

export default function FormInput<T extends FieldValues>({
  name,
  label,
  type = "text",
  required = false,
  register: propRegister,
  errors: propErrors,
}: FormInputProps<T>) {
  const context = useFormContext<T>();
  const register = propRegister ?? context?.register;
  const errors = propErrors ?? context?.formState.errors ?? {};

  const error = errors[name] as FieldError | undefined;

  if (!register) {
    throw new Error(
      `FormInput: No form context or register provided for "${name}". Wrap in FormProvider or pass register/errors manually.`
    );
  }

  return (
    <div>
      <label className="form-label fw-bold">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>

      <input
        type={type}
        className={`form-control ${error ? "is-invalid" : ""}`}
        {...register(name, {
          ...(required && {
            required:
              typeof required === "string"
                ? required
                : `${label} is required`,
          }),
        })}
      />

      {error && <small className="text-danger">{error.message}</small>}
    </div>
  );
}
