import type { AxiosError } from "axios";

export type ParsedCrudError = {
  hasResponse: boolean;
  status: number | null;
  message: string;
  details?: unknown;
  code?: string;
};

function pickMessage(data: unknown, fallback: string): string {
  if (data == null) return fallback;
  if (typeof data === "string") return data.length ? data : fallback;
  if (typeof data === "object") {
    const o = data as Record<string, unknown>;
    const m = o.message ?? o.error;
    if (typeof m === "string" && m.length) return m;
    if (Array.isArray(o.error) && o.error.length) return String(o.error[0]);
  }
  return fallback;
}

/** Normalizes Axios/fetch failures: use toast when `hasResponse` is false, modal when API returned a body. */
export function parseCrudError(err: unknown, fallbackMessage: string): ParsedCrudError {
  if (err && typeof err === "object" && "isAxiosError" in err && (err as AxiosError).isAxiosError) {
    const ax = err as AxiosError<Record<string, unknown>>;
    const res = ax.response;
    if (!res) {
      return {
        hasResponse: false,
        status: null,
        message: ax.message || fallbackMessage,
      };
    }
    const data = res.data;
    return {
      hasResponse: true,
      status: res.status,
      message: pickMessage(data, fallbackMessage),
      details: data && typeof data === "object" ? (data as Record<string, unknown>).details : undefined,
      code:
        data && typeof data === "object" && typeof (data as Record<string, unknown>).error === "string"
          ? ((data as Record<string, unknown>).error as string)
          : undefined,
    };
  }
  if (err instanceof Error) {
    return { hasResponse: false, status: null, message: err.message };
  }
  return { hasResponse: false, status: null, message: fallbackMessage };
}
