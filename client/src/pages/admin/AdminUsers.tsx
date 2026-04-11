import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, RefreshCw, Shield, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { http } from "../../api/http";
import { getRoleSlug, hasPermission, parseSession } from "../../auth/session";
import AdminLayout from "./AdminLayout";
import { Select } from "../../components/ui/Select";
import { Skeleton } from "../../components/ui/Skeleton";

type AdminUser = {
  id: number;
  username: string;
  email: string;
  role_id: number;
  role: string;
  role_name: string;
};

type Role = { id: number; slug: string; name: string };

type PermissionRow = {
  id: number;
  slug: string;
  description: string | null;
  resource: string | null;
};

type PermDetail = {
  userId: number;
  roleId: number;
  roleSlug: string;
  rolePermissions: string[];
  effective: string[];
  overrides: { permission_id: number; slug: string; granted: number }[];
};

type OverrideMode = "inherit" | "grant" | "deny";

function buildModes(detail: PermDetail, all: PermissionRow[]): Map<number, OverrideMode> {
  const m = new Map<number, OverrideMode>();
  const overrideByPid = new Map(
    detail.overrides.map((o) => [o.permission_id, o.granted === 1])
  );
  for (const p of all) {
    const ov = overrideByPid.get(p.id);
    if (ov === true) m.set(p.id, "grant");
    else if (ov === false) m.set(p.id, "deny");
    else m.set(p.id, "inherit");
  }
  return m;
}

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-3">
        <div className="flex gap-4">
          <Skeleton className="h-4 w-24" variant="line" />
          <Skeleton className="h-4 w-40" variant="line" />
          <Skeleton className="h-4 w-28" variant="line" />
        </div>
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex gap-4 border-b border-zinc-100 px-4 py-3 last:border-0">
          <Skeleton className="h-4 w-32" variant="line" />
          <Skeleton className="h-4 flex-1 max-w-xs" variant="line" />
          <Skeleton className="h-8 w-36 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export default function AdminUsers() {
  const { t } = useTranslation();
  const canRbac = hasPermission("admin.rbac.manage");
  const canEditRoles =
    hasPermission("admin.users.edit") || hasPermission("admin.rbac.manage");
  const me = parseSession()?.userdata;
  const isSuper = me?.role === "super_admin";
  const roleSlug = getRoleSlug();
  const usersSubtitleKey =
    roleSlug === "super_admin"
      ? "admin_users_subtitle_super"
      : roleSlug === "admin"
        ? "admin_users_subtitle_admin"
        : "admin_users_subtitle";

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  const [permUser, setPermUser] = useState<AdminUser | null>(null);
  const [permDetail, setPermDetail] = useState<PermDetail | null>(null);
  const [allPermissions, setAllPermissions] = useState<PermissionRow[]>([]);
  const [modes, setModes] = useState<Map<number, OverrideMode>>(new Map());
  const [permLoading, setPermLoading] = useState(false);
  const [permSaving, setPermSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([
        http.get<AdminUser[]>("/api/admin/users"),
        http.get<Role[]>("/api/admin/roles"),
      ]);
      setUsers(uRes.data);
      setRoles(rRes.data);
    } catch {
      toast.error(t("admin_error_load"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  const openPermissions = async (u: AdminUser) => {
    if (!canRbac) return;
    setPermUser(u);
    setPermLoading(true);
    setPermDetail(null);
    try {
      const [dRes, pRes] = await Promise.all([
        http.get<PermDetail>(`/api/admin/users/${u.id}/permissions`),
        http.get<PermissionRow[]>("/api/admin/permissions"),
      ]);
      setPermDetail(dRes.data);
      setAllPermissions(pRes.data);
      setModes(buildModes(dRes.data, pRes.data));
    } catch {
      toast.error(t("admin_error_load"));
      setPermUser(null);
    } finally {
      setPermLoading(false);
    }
  };

  const closeModal = () => {
    setPermUser(null);
    setPermDetail(null);
    setAllPermissions([]);
    setModes(new Map());
  };

  const setMode = (permissionId: number, mode: OverrideMode) => {
    setModes((prev) => {
      const next = new Map(prev);
      next.set(permissionId, mode);
      return next;
    });
  };

  const savePermissions = async () => {
    if (!permUser || !allPermissions.length) return;
    setPermSaving(true);
    try {
      const overrides: { permissionId: number; granted: boolean }[] = [];
      for (const p of allPermissions) {
        const mode = modes.get(p.id) ?? "inherit";
        if (mode === "grant") overrides.push({ permissionId: p.id, granted: true });
        if (mode === "deny") overrides.push({ permissionId: p.id, granted: false });
      }
      await http.put(`/api/admin/users/${permUser.id}/permissions`, { overrides });
      toast.success(t("admin_permissions_saved"));
      closeModal();
      load();
    } catch {
      toast.error(t("admin_error_save"));
    } finally {
      setPermSaving(false);
    }
  };

  const patchRole = async (userId: number, roleId: number) => {
    if (!canEditRoles) return;
    const target = roles.find((r) => r.id === roleId);
    if (target?.slug === "super_admin" && !isSuper) {
      toast.error(t("admin_only_super_assign"));
      return;
    }
    setSavingId(userId);
    try {
      await http.patch(`/api/admin/users/${userId}/role`, { roleId });
      toast.success(t("admin_role_updated"));
      load();
    } catch (e: unknown) {
      const msg =
        typeof e === "object" &&
        e !== null &&
        "response" in e &&
        typeof (e as { response?: { data?: { error?: string } } }).response?.data?.error ===
          "string"
          ? (e as { response: { data: { error: string } } }).response.data.error
          : t("admin_error_save");
      toast.error(msg);
    } finally {
      setSavingId(null);
    }
  };

  const roleOptions = isSuper ? roles : roles.filter((r) => r.slug !== "super_admin");

  return (
    <AdminLayout>
      <div>
        <header className="mb-8 flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {t("admin_nav_users")}
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-900 sm:text-3xl">
              {t("admin_users_title")}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600">{t(usersSubtitleKey)}</p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="btn-secondary inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-medium disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
            {t("admin_refresh")}
          </button>
        </header>

        {loading ? (
          <TableSkeleton />
        ) : users.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white px-6 py-12 text-center">
            <p className="text-sm text-zinc-600">{t("admin_empty_users")}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="btn-primary mt-4 inline-flex h-10 items-center rounded-lg px-5 text-sm font-medium"
            >
              {t("admin_refresh")}
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50">
                    <th className="px-4 py-3 font-medium text-zinc-700">{t("admin_col_user")}</th>
                    <th className="px-4 py-3 font-medium text-zinc-700">{t("email")}</th>
                    <th className="px-4 py-3 font-medium text-zinc-700">{t("admin_col_role")}</th>
                    {canRbac ? (
                      <th className="px-4 py-3 font-medium text-zinc-700">{t("admin_col_actions")}</th>
                    ) : null}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-zinc-100 last:border-0">
                      <td className="px-4 py-3">
                        <span className="font-medium text-zinc-900">{u.username}</span>
                        {u.id === me?.id ? (
                          <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-500">
                            {t("admin_badge_you")}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-zinc-600">{u.email}</td>
                      <td className="px-4 py-3">
                        {canEditRoles ? (
                          <Select
                            size="sm"
                            wrapperClassName="w-44"
                            className="rounded-md border-zinc-200 text-sm"
                            value={u.role_id}
                            disabled={savingId === u.id}
                            onChange={(e) => patchRole(u.id, Number(e.target.value))}
                            options={roleOptions.map((r) => ({ value: r.id, label: r.name }))}
                          />
                        ) : (
                          <div>
                            <span className="font-medium text-zinc-900">{u.role_name}</span>
                            <span className="ml-2 font-mono text-xs text-zinc-500">{u.role}</span>
                          </div>
                        )}
                      </td>
                      {canRbac ? (
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => openPermissions(u)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                          >
                            <Shield className="h-3.5 w-3.5 text-zinc-600" aria-hidden />
                            {t("admin_permissions")}
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {permUser ? (
          <div
            className="fixed inset-0 z-[220] flex items-end justify-center bg-black/40 p-4 sm:items-center"
            role="presentation"
            onClick={closeModal}
          >
            <div
              role="dialog"
              aria-modal
              aria-labelledby="perm-dialog-title"
              className="max-h-[85vh] w-full max-w-lg overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between border-b border-zinc-200 px-4 py-3">
                <div className="min-w-0 pr-4">
                  <h2 id="perm-dialog-title" className="text-base font-semibold text-zinc-900">
                    {t("admin_permissions_title")}
                  </h2>
                  <p className="mt-1 truncate text-sm text-zinc-500">
                    {permUser.username} · {permUser.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100"
                  aria-label={t("close")}
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <div className="max-h-[55vh] overflow-y-auto overscroll-contain px-4 py-3">
                {permLoading || !permDetail ? (
                  <div className="flex flex-col items-center gap-3 py-12 text-zinc-500">
                    <Loader2 className="h-8 w-8 animate-spin" aria-hidden />
                    <p className="text-sm">{t("loading")}</p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {allPermissions.map((p) => {
                      const mode = modes.get(p.id) ?? "inherit";
                      const effective = permDetail.effective.includes(p.slug);
                      return (
                        <li key={p.id} className="rounded-md border border-zinc-200 p-3">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="font-mono text-xs font-medium text-zinc-800">{p.slug}</p>
                              {p.description ? (
                                <p className="mt-1 text-xs text-zinc-600">{p.description}</p>
                              ) : null}
                              <p className="mt-1 text-xs text-zinc-500">
                                {t("admin_effective")}:{" "}
                                <span className={effective ? "font-medium text-zinc-900" : ""}>
                                  {effective ? t("admin_yes") : t("admin_no")}
                                </span>
                              </p>
                            </div>
                            <Select
                              size="sm"
                              wrapperClassName="w-full shrink-0 sm:w-40"
                              className="rounded-md text-sm"
                              value={mode}
                              onChange={(e) => setMode(p.id, e.target.value as OverrideMode)}
                              options={[
                                { value: "inherit", label: t("admin_mode_inherit") },
                                { value: "grant", label: t("admin_mode_grant") },
                                { value: "deny", label: t("admin_mode_deny") },
                              ]}
                              aria-label={p.slug}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-200 bg-zinc-50 px-4 py-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn-secondary h-9 rounded-md px-4 text-sm font-medium"
                >
                  {t("close")}
                </button>
                <button
                  type="button"
                  disabled={permLoading || permSaving}
                  onClick={savePermissions}
                  className="btn-primary inline-flex h-9 min-w-[6rem] items-center justify-center gap-2 rounded-md px-4 text-sm font-medium disabled:opacity-50"
                >
                  {permSaving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
                  {t("update")}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
