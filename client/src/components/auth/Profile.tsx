import { useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import ClientLayout from "../../layout/ClientLayout";
import { useTranslation } from "react-i18next";
import { User, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { http } from "../../api/http";
import { isSessionValid, parseSession } from "../../auth/session";
import { Input } from "../ui/Input";

type ProfileUser = { id: number; username: string; email: string };

const Profile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [user, setUser] = useState<ProfileUser | null>(
    (location.state?.user as ProfileUser | undefined) ?? null
  );
  const [loadError, setLoadError] = useState(false);
  const [loadingMe, setLoadingMe] = useState(!location.state?.user);

  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [deletePassword, setDeletePassword] = useState("");
  const [deleteSaving, setDeleteSaving] = useState(false);

  const syncFormFromUser = useCallback((u: ProfileUser) => {
    setUsername(u.username);
    setEmail(u.email);
  }, []);

  useEffect(() => {
    if (location.state?.user) {
      const u = location.state.user as ProfileUser;
      setUser(u);
      syncFormFromUser(u);
      setLoadingMe(false);
      return;
    }
    if (!isSessionValid()) {
      navigate("/login", { replace: true, state: { from: location } });
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadingMe(true);
      setLoadError(false);
      try {
        const { data } = await http.get<ProfileUser & { role?: string }>("/api/user/me");
        if (cancelled) return;
        const u = { id: data.id, username: data.username, email: data.email };
        setUser(u);
        syncFormFromUser(u);
      } catch {
        if (!cancelled) {
          setLoadError(true);
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoadingMe(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [location, location.state, navigate, syncFormFromUser]);

  const persistSessionUser = (partial: Partial<ProfileUser>) => {
    const prev = parseSession();
    const sessionData = {
      ...prev,
      userdata: {
        ...prev?.userdata,
        ...partial,
      },
      token: prev?.token,
      isLoggedIn: true as const,
    };
    sessionStorage.setItem("sessionData", JSON.stringify(sessionData));
  };

  const handleProfileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    try {
      const { data } = await http.put<{
        userUpdated?: boolean;
        username: string;
        email: string;
        id: number;
      }>("/api/user/me", { username, email });
      if (data.userUpdated) {
        toast.success(t("toast_profile_updated"));
        persistSessionUser({
          username: data.username,
          email: data.email,
          id: data.id,
        });
        setUser({ id: data.id, username: data.username, email: data.email });
      } else {
        toast.error(t("toast_profile_update_failed"));
      }
    } catch {
      toast.error(t("toast_profile_update_failed"));
    }
  };

  const handlePasswordSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmNewPassword) {
      toast.error(t("account_password_mismatch"));
      return;
    }
    setPasswordSaving(true);
    try {
      await http.patch("/api/user/me/password", {
        currentPassword,
        newPassword,
      });
      toast.success(t("toast_password_updated"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (e: unknown) {
      const code =
        typeof e === "object" &&
        e !== null &&
        "response" in e &&
        (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      if (code === "invalid_current_password") {
        toast.error(t("error_invalid_current_password"));
      } else {
        toast.error(t("toast_password_failed"));
      }
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword.trim()) {
      toast.error(t("account_delete_need_password"));
      return;
    }
    if (!window.confirm(t("account_delete_confirm"))) return;
    setDeleteSaving(true);
    try {
      await http.delete("/api/user/me", { data: { password: deletePassword } });
      toast.success(t("toast_account_deleted"));
      sessionStorage.removeItem("sessionData");
      navigate("/", { replace: true });
    } catch (e: unknown) {
      const code =
        typeof e === "object" &&
        e !== null &&
        "response" in e &&
        (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      if (code === "invalid_password") {
        toast.error(t("error_invalid_current_password"));
      } else if (code === "cannot_delete_last_super_admin") {
        toast.error(t("error_cannot_delete_last_super_admin"));
      } else {
        toast.error(t("toast_account_delete_failed"));
      }
    } finally {
      setDeleteSaving(false);
    }
  };

  if (loadingMe) {
    return (
      <ClientLayout>
        <div className="panel mx-auto max-w-md p-8 text-center text-sm text-muted">
          {t("loading")}
        </div>
      </ClientLayout>
    );
  }

  if (loadError || !user) {
    return (
      <ClientLayout>
        <div className="flex min-h-[40vh] items-center justify-center rounded-[2rem] border border-dashed border-border bg-surface/80 py-16">
          <p className="text-lg font-semibold text-muted">{t("user_not_found")}</p>
        </div>
      </ClientLayout>
    );
  }

  const id = user.id;

  return (
    <ClientLayout>
      <div className="panel mx-auto max-w-md space-y-10 p-8 sm:p-10">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">{t("profile")}</h1>
          <div className="mt-4 flex flex-col gap-3 text-muted">
            <p className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-primary" />
              <span className="font-medium text-ink">{t("username")}:</span> {username}
            </p>
            <p className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-primary" />
              <span className="font-medium text-ink">{t("email")}:</span> {email}
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
            {t("profile_section_account")}
          </h2>
          <hr className="my-4 border-border" />
          <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={id} readOnly />
            <Input
              label={t("username")}
              type="text"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.currentTarget.value)}
              className="mt-1 py-3"
              autoComplete="username"
            />
            <Input
              label={t("email")}
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              className="mt-1 py-3"
              autoComplete="email"
            />
            <button type="submit" className="btn-primary mt-2 w-full py-3">
              {t("update_profile")}
            </button>
          </form>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
            {t("profile_change_password")}
          </h2>
          <hr className="my-4 border-border" />
          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
            <Input
              label={t("current_password")}
              type="password"
              name="currentPassword"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.currentTarget.value)}
              className="mt-1 py-3"
              autoComplete="current-password"
            />
            <Input
              label={t("new_password")}
              type="password"
              name="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.currentTarget.value)}
              className="mt-1 py-3"
              autoComplete="new-password"
            />
            <Input
              label={t("confirm_new_password")}
              type="password"
              name="confirmNewPassword"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.currentTarget.value)}
              className="mt-1 py-3"
              autoComplete="new-password"
            />
            <button
              type="submit"
              className="btn-secondary w-full py-3"
              disabled={passwordSaving}
            >
              {t("save_new_password")}
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50/80 p-5">
          <h2 className="text-sm font-semibold text-red-900">{t("account_danger_zone")}</h2>
          <p className="mt-2 text-sm text-red-800/90">{t("account_delete_explain")}</p>
          <div className="mt-4 flex flex-col gap-3">
            <Input
              label={t("account_delete_password_label")}
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.currentTarget.value)}
              className="mt-1 bg-white py-3"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => void handleDeleteAccount()}
              className="w-full rounded-xl border border-red-300 bg-white py-3 text-sm font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50"
              disabled={deleteSaving}
            >
              {t("delete_account")}
            </button>
          </div>
        </div>
      </div>
    </ClientLayout>
  );
};

export default Profile;
