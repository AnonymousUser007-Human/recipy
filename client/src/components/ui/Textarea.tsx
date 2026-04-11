import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "./cn";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  labelClassName?: string;
  labelVariant?: "default" | "compact";
  error?: string;
  hint?: string;
  wrapperClassName?: string;
};

const labelDefault = "mb-1.5 block text-sm font-medium text-ink";
const labelCompact =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted";

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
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
      rows = 3,
      ...rest
    },
    ref
  ) {
    const autoId = useId();
    const tid =
      id ?? (typeof rest.name === "string" ? rest.name : undefined) ?? autoId;

    const labelCn =
      labelClassName ??
      (labelVariant === "compact" ? labelCompact : labelDefault);

    return (
      <div className={cn("w-full", wrapperClassName)}>
        {label ? (
          <label htmlFor={tid} className={labelCn}>
            {label}
          </label>
        ) : null}
        <textarea
          ref={ref}
          id={tid}
          rows={rows}
          disabled={disabled}
          className={cn(
            "input-std min-h-[5rem] w-full resize-y py-3 text-ink transition",
            error &&
              "border-red-300 focus:border-red-500 focus:shadow-[0_0_0_3px_rgb(185_28_28/0.15)]",
            disabled && "cursor-not-allowed opacity-55",
            className
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${tid}-err` : hint ? `${tid}-hint` : undefined
          }
          {...rest}
        />
        {hint && !error ? (
          <p id={`${tid}-hint`} className="mt-1 text-xs text-muted">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={`${tid}-err`} className="mt-1 text-xs font-medium text-red-600">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

export { Textarea };
