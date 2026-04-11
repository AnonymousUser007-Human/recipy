import ClientLayout from "../layout/ClientLayout";
import CEO from "../assets/img/CEO.jpg";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Search, Bookmark, Share2, UtensilsCrossed, X } from "lucide-react";
import { Linkedin } from "react-bootstrap-icons";
import { InstagramOutlined, LinkedinOutlined, TwitchOutlined, TwitterOutlined } from "@ant-design/icons";

const About = () => {
  const { t } = useTranslation();

  const features = [
    { icon: Search, text: t("about_.feature1") },
    { icon: Bookmark, text: t("about_.feature2") },
    { icon: Share2, text: t("about_.feature3") },
    { icon: UtensilsCrossed, text: t("about_.feature4") },
  ];

  const roles = [
    { label: t("about_.founder"), tone: "bg-primary/10 text-primary ring-1 ring-primary/15" },
    { label: t("about_.headOfContent"), tone: "bg-amber-50 text-amber-950 ring-1 ring-amber-200/80" },
    { label: t("about_.leadDeveloper"), tone: "bg-stone-100 text-stone-800 ring-1 ring-stone-200" },
    { label: t("about_.communityManager"), tone: "bg-violet-50 text-violet-950 ring-1 ring-violet-200/80" },
    { label: t("about_.marketingSpecialist"), tone: "bg-rose-50 text-rose-950 ring-1 ring-rose-200/80" },
  ];

  return (
    <ClientLayout>
      <motion.article
        className="mx-auto max-w-3xl"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <p className="eyebrow text-primary">{t("about")}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          {t("about_.welcome")}
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">
          {t("about_.description")}
        </p>

        <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold text-ink">
            {t("about_.ourStory")}
          </h2>
          <p className="mt-4 leading-relaxed text-muted">
            {t("about_.story")}
          </p>
        </section>

        <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold text-ink">
            {t("about_.features")}
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {features.map(({ icon: Icon, text }, i) => (
              <li
                key={i}
                className="flex gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-sm leading-relaxed text-ink sm:text-[15px]">{text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold text-ink">
            {t("about_.meetTheTeam")}
          </h2>
          <div className="mt-10 flex flex-col gap-12 lg:flex-row lg:items-start">
            <div className="w-full max-w-sm overflow-hidden rounded-[2rem] border border-border bg-surface shadow-card">
              <img
                src={CEO}
                alt="Joel Bulupiy"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="p-6">
                <h3 className="font-display text-xl font-semibold text-ink">
                  {t("about_.ceo")}
                </h3>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-2">
              {roles.map(({ label, tone }) => (
                <span
                  key={label}
                  className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold ${tone}`}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </section> */}

        <section className="mt-16 rounded-[2rem] border border-border bg-surface p-8 shadow-card sm:p-10">
          <h2 className="font-display text-2xl font-semibold text-ink">
            {t("about_.getInTouch")}
          </h2>
          <p className="mt-4 leading-relaxed text-muted">
            {t("about_.contact")}
            <a
              href="mailto:contact@astgroup.io"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              {" "}
              {t("about_.email")}
            </a>{" "}
            {t("about_.socialMedia")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <div className="flex items-center gap-3">
              {[
                {
                  href: "https://www.instagram.com/astrontechcompany",
                  icon: <InstagramOutlined className="h-5 w-5" />,
                  label: "Instagram",
                },
                {
                  href: "https://x.com/ASTGROUPInnov71",
                  icon: <TwitterOutlined className="h-5 w-5" />,
                  label: "Twitter",
                },
                {
                  href: "https://www.linkedin.com/company/ast-group-drc",
                  icon: <LinkedinOutlined className="h-5 w-5" />,
                  label: "LinkedIn",
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-zinc-600 transition-all hover:text-orange-600"
                >
                  {social.icon}
                </a>
              ))}
            </div>

          </div>
        </section>
      </motion.article>
    </ClientLayout>
  );
};

export default About;
