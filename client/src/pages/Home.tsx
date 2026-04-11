import { useEffect, useState } from "react";
import Category from "../components/category/Category";
import RecipeCard from "../components/recipe/RecipeCard";
import ClientLayout from "../layout/ClientLayout";
import axios from "axios";
import TrendingRecipes from "../components/TrendingRecipes";
import VITE_API_URL from "../components/env/envKey";
import { HomePageSkeleton } from "../components/ui/HomePageSkeleton";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { isSessionValid } from "../auth/session";

const Home = () => {
  const { t } = useTranslation();
  const [loadCategory, setLoadCategory] = useState(true);
  const [loadTrendings, setLoadTrendings] = useState(true);
  const [categories, setCategories] = useState<
    { id: number; name: string }[]
  >([]);
  const [trendings, setTrendings] = useState<
    {
      title: string;
      description: string;
      image_url: string;
      username: string;
    }[]
  >([]);

  const fetchTopFive = async () => {
    try {
      const response = await axios.get(
        `${VITE_API_URL}/api/category/topFive`
      );
      setCategories(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadCategory(false);
    }
  };

  const fetchTrendings = async () => {
    try {
      const response = await axios.get(`${VITE_API_URL}/api/trendings`);
      setTrendings(response.data);
    } catch (error) {
      console.error("Error fetching slides : ", error);
    } finally {
      setLoadTrendings(false);
    }
  };

  useEffect(() => {
    fetchTopFive();
    fetchTrendings();
  }, []);

  if (loadCategory || loadTrendings) {
    return (
      <ClientLayout>
        <HomePageSkeleton />
      </ClientLayout>
    );
  }

  const showGuestHero = !isSessionValid();

  return (
    <ClientLayout>
      <motion.div
        className="flex flex-col gap-16 lg:gap-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
      >
        {showGuestHero && (
          <motion.header
            className="relative overflow-hidden rounded-[2rem] border border-border bg-surface p-8 shadow-card sm:p-12 lg:p-14"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute bottom-0 left-1/4 h-48 w-48 rounded-full bg-amber-200/20 blur-3xl"
              aria-hidden
            />
            <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-border bg-paper px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                  <img src="/icon.png" alt="" className="h-3.5 w-3.5" aria-hidden />
                  {t("hero_badge")}
                </p>
           
                <h1 className="mt-8 max-w-xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.15rem]">
                  {t("hero_title")}
                </h1>
                <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">
                  {t("hero_subtitle")}
                </p>
                <div className="mt-10 flex flex-wrap gap-3">
                  <Link to="/register" className="btn-primary min-w-[9rem]">
                    {t("register")}
                  </Link>
                  <Link to="/login" className="btn-secondary min-w-[9rem]">
                    {t("login")}
                  </Link>
                </div>
              </div>
              <div className="hidden lg:block">
                <img
                  src="/logo.png"
                  alt="Recipy Logo"
                  className="h-48 w-72 lg:h-64 lg:w-72 rounded-3xl object-cover ring-1 ring-border/60 bg-gradient-to-br from-primary/15 via-paper to-amber-100/40"
                />
              </div>
        
            </div>
          </motion.header>
        )}
        <TrendingRecipes trendings={trendings} />
        <Category categories={categories} />
        <RecipeCard />
      </motion.div>
    </ClientLayout>
  );
};

export default Home;
