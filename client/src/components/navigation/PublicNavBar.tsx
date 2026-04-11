import PublicLinks from "./PublicLinks";
import AppLogo from "../AppLogo";
import { useEffect, useState, useRef } from "react";
import LanguageDropdown from "../LanguageDropdown";
import { useTranslation } from "react-i18next";
import { http } from "../../api/http";
import { Link, useNavigate } from "react-router-dom";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, LogOut, Menu, User } from "lucide-react";
import { hasPermission, isSessionValid, parseSession } from "../../auth/session";

const getInitials = (username: string): string => {
  const words = username.trim().split(/\s+/);
  const initials = words.map((word) => word.charAt(0).toUpperCase());
  return initials.join("") || "?";
};

const handleLogout = () => {
  sessionStorage.removeItem("sessionData");
  window.location.href = "/";
};

const PublicNavBar = () => {
  const navigate = useNavigate();
  const [initials, setInitials] = useState<string>("?");
  const [hover, setHover] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const session = parseSession();
  const userdata = session?.userdata;
  const userId = userdata?.id;
  const loggedIn = isSessionValid();

  const toProfile = async (id: number) => {
    try {
      const response = await http.get(`/api/user/${id}`);
      const userData = response.data;
      navigate("/profile", { state: { user: userData } });
    } catch (error) {
      console.error(`Error: ${error}`);
    }
  };

  useEffect(() => {
    const name = userdata?.username;
    if (name) setInitials(getInitials(name));
  }, [userdata?.username]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setHover(false);
      }
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/90 bg-surface/90 backdrop-blur-lg">
      <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <AppLogo />

        <nav className="hidden flex-1 justify-center lg:flex">
          <PublicLinks />
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {loggedIn ? (
            <div className="relative" ref={menuRef}>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-sm ring-2 ring-primary/20 transition hover:brightness-105"
                onClick={() => setHover(!hover)}
                aria-expanded={hover}
                aria-haspopup="menu"
              >
                {initials}
              </motion.button>
              <AnimatePresence>
                {hover && userId != null && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    role="menu"
                    className="absolute right-0 top-full z-30 mt-3 min-w-[12rem] overflow-hidden rounded-2xl border border-border bg-surface py-1.5 shadow-card"
                  >
                    {hasPermission("admin.dashboard") && (
                      <button
                        type="button"
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-ink transition hover:bg-paper"
                        onClick={() => navigate("/admin")}
                      >
                        <LayoutDashboard className="h-4 w-4 text-primary" />
                        {t("admin_nav_dashboard")}
                      </button>
                    )}
                    <button
                      type="button"
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-ink transition hover:bg-paper"
                      onClick={() => toProfile(userId)}
                    >
                      <User className="h-4 w-4 text-primary" />
                      {t("profile")}
                    </button>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      {t("log out")}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost h-10 px-4">
                {t("login")}
              </Link>
              <Link to="/register" className="btn-primary h-10 px-5">
                {t("register")}
              </Link>
            </div>
          )}
          <LanguageDropdown />
        </div>

        <div className="flex items-center lg:hidden">
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface text-ink shadow-sm transition hover:bg-paper"
            onClick={() => setMobileOpen(true)}
            aria-expanded={mobileOpen}
            aria-label={t("open_menu")}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <MobileNavDrawer open={mobileOpen} onClose={closeMobile} />
    </header>
  );
};

export default PublicNavBar;
