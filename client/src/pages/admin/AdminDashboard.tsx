import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { http } from "../../api/http";
import AdminLayout from "./AdminLayout";
import { getRoleSlug, hasPermission } from "../../auth/session";

type Stats = { recipes: number; users?: number };

export default function AdminDashboard() {
  const { t } = useTranslation();
  const role = getRoleSlug();
  const canViewUsers = hasPermission("admin.users.view");
  const canRbac = hasPermission("admin.rbac.manage");

  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const { data } = await http.get<Stats>("/api/admin/stats");
      setStats(data);
    } catch {
      toast.error(t("admin_error_load"));
      setStats(null);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const isModerator = role === "moderator";
  const isAdmin = role === "admin";
  const isSuper = role === "super_admin";

  const titleKey = isModerator
    ? "admin_dashboard_title_moderator"
    : isSuper
      ? "admin_dashboard_title_super"
      : isAdmin
        ? "admin_dashboard_title_admin"
        : "admin_dashboard_title";

  const subtitleKey = isModerator
    ? "admin_dashboard_subtitle_moderator"
    : isSuper
      ? "admin_dashboard_subtitle_super"
      : isAdmin
        ? "admin_dashboard_subtitle_admin"
        : "admin_dashboard_subtitle";

  const eyebrowKey = isModerator
    ? "admin_dashboard_eyebrow_moderator"
    : isSuper
      ? "admin_dashboard_eyebrow_super"
      : isAdmin
        ? "admin_dashboard_eyebrow_admin"
        : "admin_dashboard_eyebrow";

  return (
    <AdminLayout>
      <div>
        <header className="mb-8 border-b border-zinc-200 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {t(eyebrowKey)}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-900 sm:text-3xl">{t(titleKey)}</h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-600">{t(subtitleKey)}</p>
        </header>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
            {t("loading")}
          </div>
        ) : loadFailed || stats == null ? (
          <div className="rounded-lg border border-zinc-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-zinc-600">{t("admin_error_load")}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="btn-secondary mt-4 inline-flex h-10 items-center rounded-lg px-5 text-sm font-medium"
            >
              {t("admin_refresh")}
            </button>
          </div>
        ) : isModerator ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              {t("admin_dashboard_moderator_notice")}
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                {t("admin_stat_recipes")}
              </p>
              <p className="mt-2 text-3xl font-semibold tabular-nums text-zinc-900">{stats.recipes}</p>
              <Link
                to="/explore"
                className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
              >
                {t("admin_dashboard_open_recipes")}
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {isSuper ? (
              <div className="rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-950">
                <p className="font-semibold">{t("admin_dashboard_super_banner_title")}</p>
                <p className="mt-1 text-violet-900/90">{t("admin_dashboard_super_banner_body")}</p>
                {canRbac ? (
                  <Link
                    to="/admin/users"
                    className="mt-2 inline-block text-sm font-medium text-violet-800 underline"
                  >
                    {t("admin_dashboard_super_banner_link")}
                  </Link>
                ) : null}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {canViewUsers && typeof stats.users === "number" ? (
                <Link
                  to="/admin/users"
                  className="block rounded-lg border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    {t("admin_stat_users")}
                  </p>
                  <p className="mt-2 text-3xl font-semibold tabular-nums text-zinc-900">{stats.users}</p>
                  <p className="mt-3 text-sm font-medium text-primary">{t("admin_dashboard_open_users")}</p>
                </Link>
              ) : null}
              <div className="rounded-lg border border-zinc-200 bg-white p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  {t("admin_stat_recipes")}
                </p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-zinc-900">{stats.recipes}</p>
                <Link
                  to="/explore"
                  className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
                >
                  {t("admin_dashboard_open_recipes")}
                </Link>
              </div>
              {canViewUsers ? (
                <Link
                  to="/admin/roles"
                  className="block rounded-lg border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 hover:bg-zinc-50 sm:col-span-2 lg:col-span-1"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    {t("admin_nav_roles")}
                  </p>
                  <p className="mt-2 text-sm text-zinc-700">{t("admin_dashboard_roles_blurb")}</p>
                  <p className="mt-3 text-sm font-medium text-primary">{t("admin_dashboard_open_roles")}</p>
                </Link>
              ) : null}
            </div>

            {isAdmin && !isSuper ? (
              <p className="text-sm text-zinc-500">{t("admin_dashboard_admin_footer")}</p>
            ) : null}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
