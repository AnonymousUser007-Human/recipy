import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Home,
  LayoutDashboard,
  Shield,
  Users,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import ClientLayout from "../../layout/ClientLayout";
import { cn } from "../../components/ui/cn";
import { getRoleSlug, hasPermission } from "../../auth/session";

const linkClassSidebar = ({ isActive }: { isActive: boolean }) =>
  cn(
    "group flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-bold transition-all duration-200",
    isActive
      ? "bg-zinc-900 text-white shadow-xl shadow-zinc-200 ring-1 ring-zinc-900"
      : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
  );

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const role = getRoleSlug();
  const canViewUsers = hasPermission("admin.users.view");

  const links: { to: string; label: string; end: boolean; icon: LucideIcon }[] = [
    { to: "/admin", label: t("admin_nav_dashboard"), end: true, icon: LayoutDashboard },
  ];
  if (canViewUsers) {
    links.push(
      { to: "/admin/users", label: t("admin_nav_users"), end: false, icon: Users },
      { to: "/admin/roles", label: t("admin_nav_roles"), end: false, icon: Shield }
    );
  }

  const roleLabelKey =
    role === "super_admin"
      ? "admin_area_role_super"
      : role === "admin"
        ? "admin_area_role_admin"
        : role === "moderator"
          ? "admin_area_role_moderator"
          : role === "user"
            ? "admin_area_role_user"
            : null;

  return (
    <ClientLayout>
      <div className="flex min-h-[calc(100vh-120px)] flex-col lg:flex-row lg:gap-8">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-24 space-y-6">
            <div className="px-4">
              <Link
                to="/"
                className="group flex items-center gap-2 text-zinc-400 transition-colors hover:text-orange-600"
              >
                <Home size={18} />
                <span className="text-xs font-bold uppercase tracking-widest">
                  {t("admin_back_home")}
                </span>
              </Link>
              {roleLabelKey ? (
                <p className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                  <span className="font-semibold text-zinc-800">{t("admin_area_signed_in_as")}</span>
                  <br />
                  {t(roleLabelKey)}
                </p>
              ) : null}
            </div>

            <nav className="rounded-3xl border border-zinc-200 bg-white p-3 shadow-sm">
              <ul className="space-y-1">
                {links.map(({ to, label, end, icon: Icon }) => (
                  <li key={to}>
                    <NavLink to={to} end={end} className={linkClassSidebar}>
                      <Icon size={20} className="shrink-0 transition-transform group-hover:scale-110" />
                      <span className="flex-1">{label}</span>
                      <ChevronRight
                        size={14}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        <main className="flex-1 pb-24 lg:pb-0">{children}</main>

        <nav className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-zinc-200 bg-white/80 p-2 shadow-2xl backdrop-blur-xl lg:hidden">
          {links.map(({ to, label, end, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all",
                  isActive ? "bg-zinc-900 text-white" : "text-zinc-500"
                )
              }
            >
              <Icon size={18} />
              <span className={cn("hidden sm:inline")}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </ClientLayout>
  );
}
