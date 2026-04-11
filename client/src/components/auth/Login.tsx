import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import VITE_API_URL from "../env/envKey";
import { isSessionValid } from "../../auth/session";
import { AuthPageShell } from "./AuthPageShell";
import { Input } from "../ui/Input";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    if (isSessionValid()) navigate("/", { replace: true });
  }, [navigate]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const { data } = await axios.post(`${VITE_API_URL}/api/user/login`, { email, password });

      if (data.isLoggedIn) {
        const sessionData = {
          userdata: data.user,
          token: data.user.token,
          isLoggedIn: true,
        };
        
        sessionStorage.setItem("sessionData", JSON.stringify(sessionData));
        toast.success(t("toast_login_success") || "Welcome back!");
        
        const from = (location.state as any)?.from?.pathname || "/";
        navigate(from === "/register" ? "/" : from, { replace: true });
      } else {
        // Precise error handling based on backend response
        if (data.invalidPassword) toast.error(t("toast_login_invalid_password"));
        else if (data.userNotFound) toast.error(t("toast_login_user_not_found"));
        else toast.error(t("toast_login_failed"));
      }
    } catch (error) {
      toast.error(t("toast_login_failed"));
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
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{t("login")}</h1>
          <p className="mt-2 text-zinc-500">{t("auth_subtitle_login")}</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              autoComplete="email"
              required
            />
            <div className="space-y-2">
              <Input
                label={t("password_label")}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                passwordToggle
                required
              />
              <div className="text-right">
                <Link
                  to="/forgot-password"
                  className="text-sm font-semibold text-orange-600 hover:text-orange-500"
                >
                  {t("auth_forgot_password_link")}
                </Link>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-70"
          >
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : t("login")}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-500">
          {t("auth_no_account")}{" "}
          <Link to="/register" className="font-bold text-orange-600 hover:text-orange-500">
            {t("register")}
          </Link>
        </p>
      </motion.div>
    </AuthPageShell>
  );
};

export default Login;