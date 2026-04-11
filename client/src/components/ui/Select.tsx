import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "./cn";

export type SelectOption = {
  value: string | number;
  label: string;
  disabled?: boolean;
};

export type SelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "children" | "size"
> & {
  label?: string;
  error?: string;
  hint?: string;
  /** When set, options are rendered automatically */
  options?: SelectOption[];
  /** Or pass native <option> as children */
  children?: ReactNode;
  size?: "sm" | "md";
  wrapperClassName?: string;
  /** Shown when no option matches `value` (e.g. empty category) */
  placeholder?: string;
};

function valuesEqual(a: unknown, b: unknown): boolean {
  return String(a ?? "") === String(b ?? "");
}

function emitChange(
  onChange: SelectHTMLAttributes<HTMLSelectElement>["onChange"],
  value: string,
  /** Must match real <select> so consumers can use e.target.name (e.g. recipe form). */
  fieldName?: string
) {
  if (!onChange) return;
  const t = { value, name: fieldName ?? "" } as unknown as HTMLSelectElement;
  onChange({ target: t, currentTarget: t } as ChangeEvent<HTMLSelectElement>);
}

type PanelCoords = { top: number; left: number; width: number; maxH: number };

const CustomSelect = forwardRef<
  HTMLButtonElement,
  Omit<SelectProps, "children" | "multiple"> & {
    options: SelectOption[];
    selectId: string;
  }
>(function CustomSelect(
  {
    label,
    error,
    hint,
    options,
    size = "md",
    className,
    wrapperClassName,
    selectId,
    disabled,
    placeholder = "Select…",
    name,
    value,
    onChange,
    required,
    autoFocus,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ..._
  },
  ref
) {
  void _;
  const [open, setOpen] = useState(false);
  const [visualOpen, setVisualOpen] = useState(false);
  const [coords, setCoords] = useState<PanelCoords | null>(null);
  const [highlighted, setHighlighted] = useState(0);
  const triggerBox = useRef<{ el: HTMLButtonElement | null }>({ el: null });
  const listRef = useRef<HTMLDivElement>(null);

  const mergeRef = useCallback(
    (node: HTMLButtonElement | null) => {
      triggerBox.current.el = node;
      if (typeof ref === "function") ref(node);
    },
    [ref]
  );

  const selectedIndex = options.findIndex((o) => valuesEqual(o.value, value));
  const selectedOption =
    selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const displayLabel = selectedOption?.label;

  const updateCoords = useCallback(() => {
    const el = triggerBox.current.el;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const gap = 6;
    const maxH = Math.min(
      280,
      Math.max(120, window.innerHeight - rect.bottom - gap - 16)
    );
    setCoords({
      top: rect.bottom + gap,
      left: rect.left,
      width: Math.max(rect.width, 10),
      maxH,
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null);
      setVisualOpen(false);
      return;
    }
    updateCoords();
    const id = requestAnimationFrame(() => setVisualOpen(true));
    return () => cancelAnimationFrame(id);
  }, [open, updateCoords]);

  useLayoutEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => updateCoords();
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [open, updateCoords]);

  useEffect(() => {
    if (!open) return;
    const idx = options.findIndex((o) => valuesEqual(o.value, value));
    setHighlighted(idx >= 0 ? idx : 0);
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (triggerBox.current.el?.contains(t)) return;
      if (listRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => listRef.current?.focus(), 0);
      return () => clearTimeout(t);
    }
  }, [open]);

  const pickOption = (opt: SelectOption) => {
    if (opt.disabled) return;
    emitChange(onChange, String(opt.value), name);
    setOpen(false);
    triggerBox.current.el?.focus();
  };

  const moveHighlight = (delta: number) => {
    setHighlighted((prev) => {
      let i = prev + delta;
      const n = options.length;
      if (n === 0) return 0;
      i = ((i % n) + n) % n;
      let guard = 0;
      while (options[i]?.disabled && guard < n) {
        i = ((i + (delta >= 0 ? 1 : -1)) % n + n) % n;
        guard++;
      }
      return i;
    });
  };

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "Escape":
        e.preventDefault();
        setOpen(false);
        triggerBox.current.el?.focus();
        break;
      case "ArrowDown":
        e.preventDefault();
        moveHighlight(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveHighlight(-1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        {
          const opt = options[highlighted];
          if (opt) pickOption(opt);
        }
        break;
      case "Home":
        e.preventDefault();
        setHighlighted(0);
        break;
      case "End":
        e.preventDefault();
        setHighlighted(Math.max(0, options.length - 1));
        break;
      default:
        break;
    }
  };

  const describedBy = [
    error ? `${selectId}-err` : null,
    hint ? `${selectId}-hint` : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  const listboxId = `${selectId}-listbox`;

  return (
    <div className={cn("w-full", wrapperClassName)}>
      {name != null && name !== "" ? (
        <input type="hidden" name={name} value={String(value ?? "")} readOnly tabIndex={-1} aria-hidden />
      ) : null}
      {label ? (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <button
          type="button"
          ref={mergeRef}
          id={selectId}
          disabled={disabled || options.length === 0}
          autoFocus={autoFocus}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={describedBy}
          onClick={() => !disabled && options.length > 0 && setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (disabled || options.length === 0) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (!open) setOpen(true);
            } else if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen((o) => !o);
            }
          }}
          className={cn(
            "input-std flex w-full cursor-pointer items-center justify-between gap-2 text-left text-ink transition",
            "pr-10 disabled:cursor-not-allowed disabled:opacity-55",
            size === "sm" && "py-2 pl-3 pr-9 text-xs",
            size === "md" && "py-3",
            error &&
              "border-red-300 focus:border-red-500 focus:shadow-[0_0_0_3px_rgb(185_28_28/0.15)]",
            open && "border-primary/40 shadow-[var(--ring-accent)]",
            className
          )}
        >
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              !displayLabel && "text-muted"
            )}
          >
            {displayLabel ?? placeholder}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted transition-transform duration-200 ease-out",
              open && "rotate-180",
              size === "sm" && "h-3.5 w-3.5"
            )}
            aria-hidden
          />
        </button>
      </div>
      {hint && !error ? (
        <p id={`${selectId}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${selectId}-err`} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}

      {open && coords
        ? createPortal(
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              tabIndex={-1}
              aria-activedescendant={`${listboxId}-opt-${highlighted}`}
              onKeyDown={handleListKeyDown}
              style={{
                position: "fixed",
                top: coords.top,
                left: coords.left,
                width: coords.width,
                maxHeight: coords.maxH,
                zIndex: 300,
              }}
              className={cn(
                "flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xl ring-1 ring-black/[0.04]",
                "transition duration-200 ease-out motion-reduce:transition-none",
                visualOpen
                  ? "translate-y-0 scale-100 opacity-100"
                  : "-translate-y-1 scale-[0.98] opacity-0"
              )}
            >
              <div className="max-h-full overflow-y-auto overscroll-contain p-1.5">
                {options.map((opt, index) => {
                  const selected = valuesEqual(opt.value, value);
                  const hi = index === highlighted;
                  return (
                    <div
                      key={String(opt.value)}
                      id={`${listboxId}-opt-${index}`}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={opt.disabled || undefined}
                      onMouseEnter={() => setHighlighted(index)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pickOption(opt)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-150",
                        opt.disabled && "pointer-events-none cursor-not-allowed opacity-40",
                        selected &&
                          "bg-primary-muted font-semibold text-ink shadow-sm",
                        !selected &&
                          !opt.disabled &&
                          hi &&
                          "bg-paper text-ink",
                        !selected && !opt.disabled && !hi && "text-ink hover:bg-paper/90"
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">{opt.label}</span>
                      {selected ? (
                        <Check className="h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden />
                      ) : (
                        <span className="h-4 w-4 shrink-0" aria-hidden />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
});

const NativeSelect = forwardRef<HTMLSelectElement, SelectProps>(function NativeSelect(
  {
    label,
    error,
    hint,
    options,
    children,
    size = "md",
    className,
    wrapperClassName,
    id,
    disabled,
    placeholder: _placeholder,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const selectId = id ?? (typeof rest.name === "string" ? rest.name : undefined) ?? autoId;

  return (
    <div className={cn("w-full", wrapperClassName)}>
      {label ? (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          className={cn(
            "input-std w-full cursor-pointer appearance-none text-ink transition",
            "pr-10 disabled:cursor-not-allowed disabled:opacity-55",
            size === "sm" && "py-2 pl-3 pr-9 text-xs",
            size === "md" && "py-3",
            error &&
              "border-red-300 focus:border-red-500 focus:shadow-[0_0_0_3px_rgb(185_28_28/0.15)]",
            className
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${selectId}-err` : hint ? `${selectId}-hint` : undefined
          }
          {...rest}
        >
          {options
            ? options.map((opt) => (
                <option key={String(opt.value)} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <ChevronDown
          className={cn(
            "pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted",
            size === "sm" && "right-2.5 h-3.5 w-3.5"
          )}
          aria-hidden
        />
      </div>
      {hint && !error ? (
        <p id={`${selectId}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${selectId}-err`} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
});

const Select = forwardRef<HTMLSelectElement | HTMLButtonElement, SelectProps>(
  function Select(props, ref) {
    const {
      label,
      error,
      hint,
      options,
      children,
      size = "md",
      className,
      wrapperClassName,
      id,
      disabled,
      multiple,
      placeholder,
      ...rest
    } = props;

    const autoId = useId();
    const selectId = id ?? (typeof rest.name === "string" ? rest.name : undefined) ?? autoId;

    const useNative =
      multiple === true || (Boolean(children) && !options?.length);

    if (useNative) {
      return (
        <NativeSelect
          ref={ref as Ref<HTMLSelectElement>}
          label={label}
          error={error}
          hint={hint}
          options={options}
          children={children}
          size={size}
          className={className}
          wrapperClassName={wrapperClassName}
          id={id}
          disabled={disabled}
          placeholder={placeholder}
          multiple={multiple}
          {...rest}
        />
      );
    }

    if (!options?.length) {
      return (
        <div className={cn("w-full", wrapperClassName)}>
          {label ? (
            <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-ink">
              {label}
            </label>
          ) : null}
          <div
            className={cn(
              "input-std text-muted",
              size === "sm" && "py-2 text-xs",
              size === "md" && "py-3"
            )}
          >
            —
          </div>
        </div>
      );
    }

    return (
      <CustomSelect
        ref={ref as Ref<HTMLButtonElement>}
        label={label}
        error={error}
        hint={hint}
        options={options}
        size={size}
        className={className}
        wrapperClassName={wrapperClassName}
        selectId={selectId}
        disabled={disabled}
        placeholder={placeholder}
        {...rest}
      />
    );
  }
);

export { Select };
