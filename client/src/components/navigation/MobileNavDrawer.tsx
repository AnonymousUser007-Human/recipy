import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  BookOpen,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Search,
  User,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import AppLogo from "../AppLogo";
import { http } from "../../api/http";
import {
  hasPermission,
  isSessionValid,
  parseSession,
} from "../../auth/session";
import { cn } from "../ui/cn";

type NavItem = {
  to: string;
  labelKey: string;
  icon: LucideIcon;
  match: "exact" | "prefix";
};

type Props = {
  open: boolean;
  onClose: () => void;
};

function isActive(
  pathname: string,
  to: string,
  match: "exact" | "prefix"
): boolean {
  if (match === "prefix") return pathname === to || pathname.startsWith(`${to}/`);
  return pathname === to;
}

export function MobileNavDrawer({ open, onClose }: Props) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const session = parseSession();
  const userdata = session?.userdata;
  const userId = userdata?.id;
  const loggedIn = isSessionValid();
  const showAdmin = hasPermission("admin.dashboard");

  const navItems: NavItem[] = [
    { to: "/", labelKey: "home", icon: Home, match: "exact" },
    { to: "/about", labelKey: "about", icon: Info, match: "exact" },
    { to: "/search", labelKey: "search", icon: Search, match: "exact" },
    ...(loggedIn
      ? ([
          { to: "/recipe", labelKey: "new_recipe", icon: PlusCircle, match: "exact" },
          { to: "/myrecipes", labelKey: "myrecipes", icon: BookOpen, match: "exact" },
        ] as NavItem[])
      : []),
    ...(showAdmin
      ? ([
          {
            to: "/admin",
            labelKey: "admin_nav_dashboard",
            icon: LayoutDashboard,
            match: "prefix",
          },
        ] as NavItem[])
      : []),
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("sessionData");
    onClose();
    navigate("/");
  };

  const toProfile = async (id: number) => {
    try {
      const { data } = await http.get(`/api/user/${id}`);
      onClose();
      navigate("/profile", { state: { user: data } });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-ink/60 backdrop-blur-[2px]"
            aria-label={t("close")}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal
            aria-label={t("nav_menu")}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 360 }}
            className={cn(
              "absolute right-0 top-0 z-[101] flex h-[100dvh] max-h-[100dvh] w-[min(100%,420px)] flex-col",
              "border-l border-border bg-surface shadow-[-12px_0_40px_rgb(0_0_0/0.12)]"
            )}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-4">
              <Link
                to="/"
                onClick={onClose}
                className="min-w-0 flex-1"
                aria-label="Recipy home"
              >
                <AppLogo />
              </Link>
              <button
                type="button"
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-paper text-ink transition hover:bg-surface active:scale-[0.98]"
                onClick={onClose}
                aria-label={t("close")}
              >
                <X className="h-6 w-6" strokeWidth={2} />
              </button>
            </div>

            <nav
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4"
              aria-label={t("nav_menu")}
            >
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                {t("nav_menu")}
              </p>
              <ul className="flex flex-col gap-1">
                {navItems.map(({ to, labelKey, icon: Icon, match }) => {
                  const active = isActive(location.pathname, to, match);
                  return (
                    <li key={to}>
                      <Link
                        to={to}
                        onClick={onClose}
                        className={cn(
                          "flex min-h-[52px] items-center gap-4 rounded-2xl px-4 py-3 text-base font-semibold transition",
                          active
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-ink hover:bg-paper active:bg-paper"
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-6 w-6 shrink-0",
                            active ? "text-primary-foreground" : "text-primary"
                          )}
                          strokeWidth={2}
                          aria-hidden
                        />
                        {t(labelKey)}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="my-6 h-px bg-border" />

              <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                {t("change_language")}
              </p>
              <div className="grid grid-cols-2 gap-2 px-1">
                <button
                  type="button"
                  onClick={() => i18n.changeLanguage("en")}
                  className={cn(
                    "min-h-[52px] rounded-2xl border-2 text-sm font-bold transition active:scale-[0.99]",
                    i18n.language === "en"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-paper text-ink hover:border-primary/40"
                  )}
                >
                  {t("english")}
                </button>
                <button
                  type="button"
                  onClick={() => i18n.changeLanguage("fr")}
                  className={cn(
                    "min-h-[52px] rounded-2xl border-2 text-sm font-bold transition active:scale-[0.99]",
                    i18n.language === "fr"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-paper text-ink hover:border-primary/40"
                  )}
                >
                  {t("french")}
                </button>
              </div>

              <div className="my-6 h-px bg-border" />

              <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                {t("mobile_section_account")}
              </p>

              {!loggedIn ? (
                <div className="flex flex-col gap-2 px-1">
                  <Link
                    to="/login"
                    onClick={onClose}
                    className="flex min-h-[52px] items-center justify-center rounded-2xl border-2 border-border bg-surface text-base font-semibold text-ink transition hover:bg-paper"
                  >
                    {t("login")}
                  </Link>
                  <Link
                    to="/register"
                    onClick={onClose}
                    className="flex min-h-[52px] items-center justify-center rounded-2xl bg-primary text-base font-semibold text-primary-foreground shadow-sm transition hover:brightness-105"
                  >
                    {t("register")}
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => userId != null && toProfile(userId)}
                    disabled={userId == null}
                    className="flex min-h-[52px] items-center gap-4 rounded-2xl border border-border bg-paper px-4 py-3 text-left text-base font-semibold text-ink transition hover:bg-surface disabled:opacity-50"
                  >
                    <User className="h-6 w-6 shrink-0 text-primary" aria-hidden />
                    {t("profile")}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex min-h-[52px] items-center gap-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-left text-base font-semibold text-red-800 transition hover:bg-red-100"
                  >
                    <LogOut className="h-6 w-6 shrink-0" aria-hidden />
                    {t("log out")}
                  </button>
                </div>
              )}
            </nav>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
