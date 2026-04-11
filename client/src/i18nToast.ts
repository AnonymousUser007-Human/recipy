import toast from "react-hot-toast";
import i18n from "../i18n";

/**
 * Toasts that follow the current i18n language (en/fr).
 * Prefer `useTranslation().t` + `toast` in components; use this from plain TS
 * (e.g. interceptors) where hooks are not available.
 */
export function toastT(
  variant: "success" | "error",
  key: string,
  options?: Record<string, string | number>
) {
  const msg = i18n.t(key, options);
  return variant === "success" ? toast.success(msg) : toast.error(msg);
}
