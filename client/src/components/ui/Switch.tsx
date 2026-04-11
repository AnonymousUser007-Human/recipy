import { useId } from "react";
import { cn } from "./cn";

export type SwitchProps = {
  id?: string;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  error?: string;
  wrapperClassName?: string;
  /** Screen reader label if no visible label */
  "aria-label"?: string;
};

export function Switch({
  id,
  checked,
  onCheckedChange,
  label,
  description,
  disabled,
  error,
  wrapperClassName,
  "aria-label": ariaLabel,
}: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? autoId;

  return (
    <div className={cn("w-full", wrapperClassName)}>
      <div className="flex items-center justify-between gap-4">
        {(label || description) && (
          <div className="min-w-0 flex-1">
            {label ? (
              <span
                id={`${switchId}-label`}
                className="block text-sm font-medium text-ink"
              >
                {label}
              </span>
            ) : null}
            {description ? (
              <p className="mt-0.5 text-xs text-muted">{description}</p>
            ) : null}
          </div>
        )}
        <button
          type="button"
          id={switchId}
          role="switch"
          aria-checked={checked}
          aria-labelledby={label ? `${switchId}-label` : undefined}
          aria-label={!label ? ariaLabel : undefined}
          disabled={disabled}
          onClick={() => !disabled && onCheckedChange(!checked)}
          className={cn(
            "relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
            checked ? "bg-primary" : "bg-border",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          <span
            className={cn(
              "pointer-events-none absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-md ring-1 ring-black/5 transition-all duration-200",
              checked ? "right-0.5" : "left-0.5"
            )}
            aria-hidden
          />
        </button>
      </div>
      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  );
}
