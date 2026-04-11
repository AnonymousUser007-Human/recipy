import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import VITE_API_URL from "../env/envKey";
import { isSessionValid } from "../../auth/session";
import { AuthPageShell } from "./AuthPageShell";
import { Input } from "../ui/Input";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("token")?.trim() ?? "", [searchParams]);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (isSessionValid()) navigate("/", { replace: true });
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token) {
      toast.error(t("toast_reset_token_invalid"));
      return;
    }
    if (password.length < 8) {
      toast.error(t("auth_password_hint"));
      return;
    }
    if (password !== confirm) {
      toast.error(t("auth_reset_password_mismatch"));
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${VITE_API_URL}/api/user/reset-password`, {
        token,
        password,
      });
      if (data.ok) {
        toast.success(t("toast_reset_password_success"));
        navigate("/login", { replace: true });
      } else {
        toast.error(t("toast_reset_password_failed"));
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        toast.error(t("toast_reset_token_invalid"));
      } else {
        toast.error(t("toast_reset_password_failed"));
      }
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
            {t("auth_reset_password_title")}
          </h1>
          <p className="mt-2 text-zinc-500">{t("auth_reset_password_subtitle")}</p>
        </div>

        {!token ? (
          <p className="text-center text-sm text-red-600">{t("toast_reset_token_invalid")}</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Input
                label={t("auth_reset_password_new")}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                passwordToggle
                minLength={8}
                required
              />
              <Input
                label={t("auth_reset_password_confirm")}
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                passwordToggle
                minLength={8}
                required
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-70"
            >
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                t("auth_reset_password_submit")
              )}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-zinc-500">
          <Link to="/login" className="font-bold text-orange-600 hover:text-orange-500">
            {t("auth_forgot_password_back_login")}
          </Link>
        </p>
      </motion.div>
    </AuthPageShell>
  );
};

export default ResetPassword;
