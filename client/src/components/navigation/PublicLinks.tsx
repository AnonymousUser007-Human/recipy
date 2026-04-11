import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { cn } from "../ui/cn";
import { hasPermission, isSessionValid } from "../../auth/session";

type PublicLinksProps = {
  onNavigate?: () => void;
  className?: string;
};

const PublicLinks = ({ onNavigate, className }: PublicLinksProps) => {
  const { t } = useTranslation();
  const actualRoute = useLocation();
  const showAdmin = hasPermission("admin.dashboard");
  const loggedIn = isSessionValid();

  const linksData = [
    { title: "home", route: "/" },
    { title: "about", route: "/about" },
    ...(loggedIn
      ? [
          { title: "new_recipe" as const, route: "/recipe" },
          { title: "myrecipes" as const, route: "/myrecipes" },
        ]
      : []),
    ...(showAdmin
      ? [{ title: "admin_nav_dashboard" as const, route: "/admin" }]
      : []),
  ];

  return (
    <nav
      className={cn(
        "flex flex-col gap-1 rounded-2xl border border-border/80 bg-paper/60 p-1.5 lg:flex-row lg:items-center lg:gap-0.5 lg:bg-transparent lg:p-0 lg:border-0",
        className
      )}
    >
      {linksData.map((link, i) => {
        const active =
          link.route === "/admin"
            ? actualRoute.pathname.startsWith("/admin")
            : actualRoute.pathname === link.route;
        return (
          <Link
            key={i}
            to={link.route}
            onClick={onNavigate}
            className={cn(
              "rounded-xl px-4 py-2.5 text-sm font-medium transition lg:py-2",
              active
                ? "bg-surface text-primary shadow-sm ring-1 ring-border"
                : "text-muted hover:bg-surface/80 hover:text-ink"
            )}
          >
            {t(link.title)}
          </Link>
        );
      })}
    </nav>
  );
};

export default PublicLinks;
