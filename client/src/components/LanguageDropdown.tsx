import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, Globe } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import "../../i18n.ts";

const LanguageDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  const languages = [
    { code: "en", label: "english" },
    { code: "fr", label: "french" },
  ];

  const handleChangeLanguage = (newLanguage: string) => {
    setCurrentLanguage(newLanguage);
    i18n.changeLanguage(newLanguage);
    setIsOpen(false);
  };

  const nonCurrentLanguages = languages.filter(
    (language) => language.code !== currentLanguage
  );

  return (
    <div className="relative hidden sm:inline-block">
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-sm font-medium text-ink shadow-sm transition hover:border-primary/30 hover:bg-paper"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <Globe className="h-4 w-4 text-primary" aria-hidden />
        {t(currentLanguage === "en" ? "english" : "french")}
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.ul
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-20 mt-2 min-w-[10rem] overflow-hidden rounded-2xl border border-border bg-surface py-1 shadow-card"
          >
            {nonCurrentLanguages.map((language) => (
              <li key={language.code}>
                <button
                  type="button"
                  className="block w-full px-4 py-2.5 text-left text-sm font-medium text-ink transition hover:bg-paper"
                  onClick={() => handleChangeLanguage(language.code)}
                >
                  {t(language.label)}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LanguageDropdown;
