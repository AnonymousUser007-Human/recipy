export type SessionData = {
  userdata?: {
    id: number;
    username: string;
    email?: string;
    role?: string;
    permissions?: string[];
  };
  token?: string;
  isLoggedIn?: boolean;
};

export function parseSession(): SessionData | null {
  const raw = sessionStorage.getItem("sessionData");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionData;
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  return parseSession()?.token ?? null;
}

/** Client-side check; server remains authoritative. */
export function hasPermission(slug: string): boolean {
  const data = parseSession();
  if (!data?.userdata) return false;
  if (data.userdata.role === "super_admin") return true;
  return (data.userdata.permissions ?? []).includes(slug);
}

/** Role slug from session (`user` | `moderator` | `admin` | `super_admin`). */
export function getRoleSlug(): string | undefined {
  return parseSession()?.userdata?.role;
}

/** Valid session: logged in with userdata and JWT. */
export function isSessionValid(): boolean {
  const data = parseSession();
  if (!data?.userdata?.username) return false;
  if (data.isLoggedIn !== true) return false;
  if (!data.token || typeof data.token !== "string") return false;
  return true;
}
