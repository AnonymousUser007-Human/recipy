import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshCw } from "lucide-react";
import { toast } from "react-hot-toast";
import { http } from "../../api/http";
import AdminLayout from "./AdminLayout";
import { Skeleton } from "../../components/ui/Skeleton";
import { getRoleSlug } from "../../auth/session";

type Perm = {
  id: number;
  slug: string;
  description: string | null;
  resource: string | null;
};

type RoleRow = {
  id: number;
  slug: string;
  name: string;
  permissions: Perm[];
};

export default function AdminRoles() {
  const { t } = useTranslation();
  const roleSlug = getRoleSlug();
  const rolesSubtitleKey =
    roleSlug === "super_admin"
      ? "admin_roles_subtitle_super"
      : roleSlug === "admin"
        ? "admin_roles_subtitle_admin"
        : "admin_roles_subtitle";
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await http.get<{ roles: RoleRow[] }>("/api/admin/rbac-overview");
      setRoles(data.roles);
    } catch {
      toast.error(t("admin_error_load"));
      setRoles([]);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminLayout>
      <div>
        <header className="mb-8 flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {t("admin_roles_eyebrow")}
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-900 sm:text-3xl">
              {t("admin_roles_title")}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600">{t(rolesSubtitleKey)}</p>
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

        {roleSlug === "super_admin" ? (
          <div className="mb-6 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-950">
            {t("admin_roles_super_note")}
          </div>
        ) : null}

        {loading ? (
          <div className="space-y-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-lg border border-zinc-200 bg-white p-4">
                <Skeleton className="h-5 w-40" variant="line" />
                <div className="mt-4 space-y-2">
                  <Skeleton className="h-4 w-full max-w-md" variant="line" />
                  <Skeleton className="h-4 w-full max-w-sm" variant="line" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {roles.map((r) => (
              <section
                key={r.id}
                className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
              >
                <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-3">
                  <h2 className="text-base font-semibold text-zinc-900">{r.name}</h2>
                  <p className="mt-0.5 font-mono text-xs text-zinc-500">{r.slug}</p>
                </div>
                {r.permissions.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-zinc-500">{t("admin_roles_no_perms")}</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[32rem] text-left text-sm">
                      <thead>
                        <tr className="border-b border-zinc-200 bg-white">
                          <th className="px-4 py-2 font-medium text-zinc-700">
                            {t("admin_roles_col_permission")}
                          </th>
                          <th className="px-4 py-2 font-medium text-zinc-700">
                            {t("admin_roles_col_resource")}
                          </th>
                          <th className="px-4 py-2 font-medium text-zinc-700">
                            {t("admin_roles_col_description")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.permissions.map((p) => (
                          <tr key={p.id} className="border-b border-zinc-100 last:border-0">
                            <td className="px-4 py-2 font-mono text-xs text-zinc-900">{p.slug}</td>
                            <td className="px-4 py-2 text-zinc-600">{p.resource ?? "—"}</td>
                            <td className="px-4 py-2 text-zinc-600">{p.description ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
