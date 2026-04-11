import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import ClientLayout from "../layout/ClientLayout";
import { useTranslation } from "react-i18next";

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <ClientLayout>
      <motion.div
        className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="font-display text-[clamp(5rem,18vw,9rem)] font-semibold leading-none text-primary/15">
          404
        </p>
        <h1 className="mt-6 font-display text-3xl font-semibold text-ink sm:text-4xl">
          {t("not_found_title")}
        </h1>
        <p className="mt-4 max-w-md text-muted">{t("not_found_body")}</p>
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="btn-primary inline-flex items-center gap-2 px-7">
            <Home className="h-4 w-4" />
            {t("back_home")}
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="btn-secondary inline-flex items-center gap-2 px-7"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("go_back")}
          </button>
        </div>
      </motion.div>
    </ClientLayout>
  );
};

export default NotFound;
