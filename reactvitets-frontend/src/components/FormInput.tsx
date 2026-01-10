import {
  type FieldValues,
  type Path,
  useFormContext,
  type RegisterOptions,
  type FieldError,
  type UseFormRegister,
} from "react-hook-form";

type FormInputProps<T extends FieldValues> = {
  name: Path<T>;
  label: string;
  type?: string;
  autocomplete?: string;
  placeholder?: string;
  required?: boolean | string;
  register?: UseFormRegister<T>;
  errors?: Partial<Record<Path<T>, FieldError>>;
  rules?: RegisterOptions<T, Path<T>>; // <--- Use T and Path<T>
};

export default function FormInput<T extends FieldValues>({
  name,
  label,
  type = "text",
  placeholder = "",
  autocomplete = "",
  required = false,
  register: propRegister,
  errors: propErrors,
  rules,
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

  // Merge required + rules safely
  const validationRules: RegisterOptions<T, Path<T>> = {
    ...rules,
    ...(required
      ? { required: typeof required === "string" ? required : `${label} is required` }
      : {}),
  };

  return (
    <div>
      <label className="form-label fw-bold">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        autoComplete={autocomplete}
        className={`form-control ${error ? "is-invalid" : ""}`}
        {...register(name, validationRules)}
      />

      {error && <small className="text-danger">{error.message}</small>}
    </div>
  );
}
