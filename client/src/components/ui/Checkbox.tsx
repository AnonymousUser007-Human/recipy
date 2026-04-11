import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "./cn";

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label?: string;
  description?: string;
  error?: string;
  wrapperClassName?: string;
};

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    label,
    description,
    error,
    wrapperClassName,
    className,
    id,
    disabled,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const boxId = id ?? autoId;

  return (
    <div className={cn("w-full", wrapperClassName)}>
      <div className="flex items-start gap-3">
        <input
          ref={ref}
          id={boxId}
          type="checkbox"
          disabled={disabled}
          className={cn(
            "mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary",
            "focus:ring-2 focus:ring-primary/25 focus:ring-offset-0",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-red-400",
            className
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${boxId}-err` : description ? `${boxId}-desc` : undefined
          }
          {...rest}
        />
        {(label || description) && (
          <div className="min-w-0 flex-1">
            {label ? (
              <label
                htmlFor={boxId}
                className={cn(
                  "text-sm font-medium text-ink",
                  disabled && "cursor-not-allowed opacity-50"
                )}
              >
                {label}
              </label>
            ) : null}
            {description ? (
              <p id={`${boxId}-desc`} className="mt-0.5 text-xs text-muted">
                {description}
              </p>
            ) : null}
          </div>
        )}
      </div>
      {error ? (
        <p id={`${boxId}-err`} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
});

export { Checkbox };
