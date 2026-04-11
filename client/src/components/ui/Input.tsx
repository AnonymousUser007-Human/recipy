import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
} from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "./cn";

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label?: string;
  /** Overrides label + labelVariant styling */
  labelClassName?: string;
  labelVariant?: "default" | "compact";
  error?: string;
  hint?: string;
  wrapperClassName?: string;
  inputSize?: "sm" | "md";
  /** Eye toggle for password fields */
  passwordToggle?: boolean;
};

const labelDefault = "mb-1.5 block text-sm font-medium text-ink";
const labelCompact =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted";

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    labelClassName,
    labelVariant = "default",
    error,
    hint,
    wrapperClassName,
    className,
    id,
    disabled,
    type,
    passwordToggle,
    inputSize = "md",
    ...rest
  },
  ref
) {
  const autoId = useId();
  const inputId = id ?? (typeof rest.name === "string" ? rest.name : undefined) ?? autoId;
  const [pwVisible, setPwVisible] = useState(false);

  const isPasswordToggle = passwordToggle && (type === "password" || type === undefined);
  const inputType = isPasswordToggle ? (pwVisible ? "text" : "password") : type;

  const labelCn =
    labelClassName ??
    (labelVariant === "compact" ? labelCompact : labelDefault);

  return (
    <div className={cn("w-full", wrapperClassName)}>
      {label ? (
        <label htmlFor={inputId} className={labelCn}>
          {label}
        </label>
      ) : null}
      <div className={cn("relative", isPasswordToggle && "flex")}>
        <input
          ref={ref}
          id={inputId}
          type={inputType ?? "text"}
          disabled={disabled}
          className={cn(
            "input-std w-full text-ink transition",
            inputSize === "md" && "py-3",
            inputSize === "sm" && "py-2 text-sm",
            isPasswordToggle && "pr-12",
            error &&
              "border-red-300 focus:border-red-500 focus:shadow-[0_0_0_3px_rgb(185_28_28/0.15)]",
            disabled && "cursor-not-allowed opacity-55",
            className
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${inputId}-err` : hint ? `${inputId}-hint` : undefined
          }
          {...rest}
        />
        {isPasswordToggle ? (
          <button
            type="button"
            onClick={() => setPwVisible((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-paper hover:text-ink"
            aria-label={pwVisible ? "Hide password" : "Show password"}
            tabIndex={-1}
          >
            {pwVisible ? (
              <EyeOff className="h-5 w-5" aria-hidden />
            ) : (
              <Eye className="h-5 w-5" aria-hidden />
            )}
          </button>
        ) : null}
      </div>
      {hint && !error ? (
        <p id={`${inputId}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${inputId}-err`} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
});

export { Input };
