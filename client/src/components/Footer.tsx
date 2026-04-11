import { useTranslation } from "react-i18next";
import { Mail, MessageCircle } from "lucide-react";

const SOCIAL_LINKS = [
  {
    label: "Mail",
    href: "mailto:contact@astgroup.io",
    icon: Mail,
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/243981974042",
    icon: MessageCircle,
  },
];

const Footer = ({ variant = "default" }) => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  const isDark = variant === "dark";

  // Theme configuration to keep the JSX clean
  const theme = {
    wrapper: isDark ? "bg-zinc-950 border-zinc-800" : "bg-white border-zinc-200",
    textMain: isDark ? "text-zinc-100" : "text-zinc-900",
    textMuted: isDark ? "text-zinc-500" : "text-zinc-500",
    socialBtn: isDark 
      ? "bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800" 
      : "bg-zinc-100 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200",
  };

  return (
    <footer className={`border-t py-12 px-6 sm:px-12 ${theme.wrapper}`}>
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          
          {/* Brand Section */}
          <div className="flex flex-col items-center gap-4 md:items-start">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm overflow-hidden border-primary">
                <img
                  src="/icon.png"
                  alt="Recipy logo"
                  className="h-8 w-8 object-cover"
                />
              </div>
              <span className={`text-xl font-bold tracking-tight ${theme.textMain}`}>
                Recipy
              </span>
            </div>
      
            <p className={`max-w-xs text-sm leading-relaxed ${theme.textMuted}`}>
              {t("footer_tagline")}
            </p>
          </div>

          {/* Navigation/Socials */}
          <nav className="flex flex-wrap justify-center gap-3">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${theme.socialBtn}`}
              >
                <link.icon size={16} />
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Bottom Bar */}
        <div className={`mt-12 flex flex-col items-center justify-between border-t pt-8 md:flex-row ${isDark ? 'border-zinc-900' : 'border-zinc-100'}`}>
          <div className="text-center md:text-left">
            <p className={`text-sm font-medium ${theme.textMain}`}>
              &copy; {year}{" "}
              <a href="https://asthroup.io" className="hover:underline transition-colors">
                AST GROUP
              </a>
            </p>
            <p className={`mt-1 text-xs uppercase tracking-wider ${theme.textMuted}`}>
              {t("footer_powered_by", { company: "AST GROUP TECH" })}
            </p>
          </div>
          
          <div className={`mt-4 text-xs md:mt-0 ${theme.textMuted}`}>
            All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;