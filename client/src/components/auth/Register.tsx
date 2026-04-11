import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { Loader2 } from "lucide-react";
import VITE_API_URL from "../env/envKey";
import { isSessionValid } from "../../auth/session";
import { AuthPageShell } from "./AuthPageShell";
import { Input } from "../ui/Input";

const Register = () => {
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (isSessionValid()) navigate("/", { replace: true });
  }, [navigate]);

  const handleSignup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (formData.password.length < 8) return;

    setSubmitting(true);
    try {
      const { data } = await axios.post(`${VITE_API_URL}/api/user`, formData);
      if (data.isCreated) {
        toast.success(t("toast_register_success"));
        navigate("/login");
      } else {
        toast.error(data.error || t("toast_register_failed"));
      }
    } catch (error) {
      toast.error(t("toast_register_failed"));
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
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{t("register")}</h1>
          <p className="mt-2 text-zinc-500">{t("auth_subtitle_register")}</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-5">
          <Input
            label={t("username")}
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            placeholder="johndoe"
            required
          />
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="email@example.com"
            required
          />
          <Input
            label={t("password_label")}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="••••••••"
            passwordToggle
            required
            hint={t("auth_password_hint")}
            error={formData.password.length > 0 && formData.password.length < 8 ? "Min 8 characters" : undefined}
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-70"
          >
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : t("register")}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-500">
          {t("auth_have_account")}{" "}
          <Link to="/login" className="font-bold text-orange-600 hover:text-orange-500">
            {t("login")}
          </Link>
        </p>
      </motion.div>
    </AuthPageShell>
  );
};

export default Register;