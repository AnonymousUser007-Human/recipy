import { X } from "lucide-react";

export type CrudErrorModalProps = {
  open: boolean;
  title: string;
  message: string;
  details?: unknown;
  onClose: () => void;
  closeLabel: string;
};

/** Server-returned CRUD errors (4xx/5xx with body) — not for success or quick validation hints. */
export function CrudErrorModal({
  open,
  title,
  message,
  details,
  onClose,
  closeLabel,
}: CrudErrorModalProps) {
  if (!open) return null;

  const detailsText =
    details != null
      ? typeof details === "string"
        ? details
        : JSON.stringify(details, null, 2)
      : null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-end justify-center bg-black/45 p-4 sm:items-center"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="alertdialog"
        aria-labelledby="crud-error-title"
        aria-describedby="crud-error-desc"
        className="max-h-[min(90vh,32rem)] w-full max-w-md overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-border px-4 py-3">
          <h2 id="crud-error-title" className="pr-2 text-base font-semibold text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-paper"
            aria-label={closeLabel}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto px-4 py-3">
          <p id="crud-error-desc" className="text-sm leading-relaxed text-ink">
            {message}
          </p>
          {detailsText ? (
            <pre className="mt-3 max-h-40 overflow-auto rounded-lg bg-paper p-3 text-xs text-muted">
              {detailsText}
            </pre>
          ) : null}
        </div>
        <div className="border-t border-border bg-paper/50 px-4 py-3">
          <button type="button" onClick={onClose} className="btn-primary w-full rounded-lg py-2.5 text-sm font-semibold">
            {closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
