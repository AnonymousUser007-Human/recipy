import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import VITE_API_URL from "../env/envKey";
import { isSessionValid } from "../../auth/session";
import { AuthPageShell } from "./AuthPageShell";
import { Input } from "../ui/Input";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (isSessionValid()) navigate("/", { replace: true });
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${VITE_API_URL}/api/user/forgot-password`, { email });
      toast.success(t("toast_forgot_password_sent"));
      setEmail("");
    } catch {
      toast.error(t("toast_forgot_password_error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthPageShell logo="/logo.png">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-8"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            {t("auth_forgot_password_title")}
          </h1>
          <p className="mt-2 text-zinc-500">{t("auth_forgot_password_subtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            autoComplete="email"
            required
          />
          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-70"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              t("auth_forgot_password_submit")
            )}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-500">
          <Link
            to="/login"
            className="font-bold text-orange-600 hover:text-orange-500"
          >
            {t("auth_forgot_password_back_login")}
          </Link>
        </p>
      </motion.div>
    </AuthPageShell>
  );
};

export default ForgotPassword;
