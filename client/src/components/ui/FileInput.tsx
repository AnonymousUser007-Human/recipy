import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
} from "react";
import { Upload } from "lucide-react";
import { cn } from "./cn";

export type FileInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label?: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
  /** Shown on the browse button */
  buttonLabel?: string;
  /** Hide the native-looking file name line; use with custom trigger + ref */
  hideFileName?: boolean;
};

const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  {
    label,
    error,
    hint,
    wrapperClassName,
    className,
    id,
    disabled,
    buttonLabel = "Choose file",
    hideFileName,
    onChange,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const fid = id ?? (typeof rest.name === "string" ? rest.name : undefined) ?? autoId;
  const [fileName, setFileName] = useState<string | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setFileName(f?.name ?? null);
    onChange?.(e);
  };

  return (
    <div className={cn("w-full", wrapperClassName)}>
      {label ? (
        <label htmlFor={fid} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
        </label>
      ) : null}
      <div
        className={cn(
          "flex flex-col gap-2 sm:flex-row sm:items-center",
          hideFileName && "sm:flex-col sm:items-stretch"
        )}
      >
        <input
          ref={ref}
          id={fid}
          type="file"
          disabled={disabled}
          onChange={handleChange}
          className={cn("sr-only", className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${fid}-err` : hint ? `${fid}-hint` : undefined
          }
          {...rest}
        />
        <label
          htmlFor={fid}
          className={cn(
            "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-paper",
            disabled && "pointer-events-none opacity-50"
          )}
        >
          <Upload className="h-4 w-4 text-primary" aria-hidden />
          {buttonLabel}
        </label>
        {!hideFileName && fileName ? (
          <span className="truncate text-sm text-muted">{fileName}</span>
        ) : null}
      </div>
      {hint && !error ? (
        <p id={`${fid}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${fid}-err`} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
});

export { FileInput };
