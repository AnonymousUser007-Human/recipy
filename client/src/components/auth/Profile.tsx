import { useLocation } from "react-router-dom";
import { useState } from "react";
import ClientLayout from "../../layout/ClientLayout";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { User, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { http } from "../../api/http";
import { parseSession } from "../../auth/session";
import { Input } from "../ui/Input";
import { HiddenField } from "../ui/HiddenField";

const Profile = () => {
  const location = useLocation();
  const user = location.state?.user as
    | { id: number; username: string; email: string }
    | undefined;
  const { t } = useTranslation();

  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const id = user?.id;

  if (!user || id == null) {
    return (
      <ClientLayout>
        <div className="flex min-h-[40vh] items-center justify-center rounded-[2rem] border border-dashed border-border bg-surface/80 py-16">
          <p className="text-lg font-semibold text-muted">
            {t("user_not_found") ?? "User not found"}
          </p>
        </div>
      </ClientLayout>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const response = await http.put("/api/user/updateUser", {
        username,
        email,
        id,
      });
      if (response.data.userUpdated) {
        toast.success(t("toast_profile_updated"));
        const prev = parseSession();
        const sessionData = {
          ...prev,
          userdata: {
            ...prev?.userdata,
            username,
            email,
            id,
          },
          token: prev?.token,
          isLoggedIn: true,
        };
        sessionStorage.setItem("sessionData", JSON.stringify(sessionData));
      } else {
        toast.error(t("toast_profile_update_failed"));
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(t("toast_profile_update_failed"));
    }
  };

  return (
    <ClientLayout>
      <motion.div
        className="panel mx-auto max-w-md p-8 sm:p-10"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="mb-6 font-display text-2xl font-bold tracking-tight text-ink">
          {t("profile")}
        </h1>
        <div className="mb-6 flex flex-col gap-3 text-muted">
          <p className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-primary" />
            <span className="font-medium text-ink">{t("username")}:</span>{" "}
            {username}
          </p>
          <p className="flex items-center gap-2 text-sm">
            <Mail className="h-4 w-4 text-primary" />
            <span className="font-medium text-ink">{t("email")}:</span> {email}
          </p>
        </div>
        <hr className="mb-6 border-border" />
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" method="post">
          <HiddenField name="id" value={id} />
          <Input
            label={t("username")}
            type="text"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.currentTarget.value)}
            className="mt-1 py-3"
          />
          <Input
            label={t("email")}
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            className="mt-1 py-3"
          />
          <button type="submit" className="btn-primary mt-2 w-full py-3">
            {t("update_profile")}
          </button>
        </form>
      </motion.div>
    </ClientLayout>
  );
};

export default Profile;
