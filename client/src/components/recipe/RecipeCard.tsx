import { useEffect, useState } from "react";
import axios from "axios";
import { Clock, Heart, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { CarouselProvider, Slider, Slide } from "pure-react-carousel";
import "pure-react-carousel/dist/react-carousel.es.css";
import { motion } from "framer-motion";
import { customCarouselArrow } from "./customCarouselArrow";
import ButtonCarousel from "../navigation/Carousel/Buttons";
import VITE_API_URL from "../env/envKey";
import { SkeletonRecipeCard } from "../ui/SkeletonRecipeCard";
import { Skeleton } from "../ui/Skeleton";
import toast from "react-hot-toast";
import { isSessionValid } from "../../auth/session";
import { cn } from "../ui/cn";

interface Recipe {
  id: number;
  title: string;
  description: string;
  prep_time: number;
  cook_time: number;
  difficulty: string;
  image_url: string;
  category_id: number;
  category: string;
  userId: number;
  userLikeId: number[];
  username: string;
  total_likes: number;
}

const ITEMS_PER_PAGE = 6;

function difficultyPillClass(difficulty: string) {
  const d = difficulty?.toLowerCase?.() ?? "";
  if (d === "easy")
    return "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80";
  if (d === "hard")
    return "bg-red-50 text-red-800 ring-1 ring-red-200/80";
  return "bg-amber-50 text-amber-900 ring-1 ring-amber-200/80";
}

const RecipeCard = () => {
  const { t } = useTranslation();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const sessionItem = JSON.parse(sessionStorage.getItem("sessionData") ?? "{}");
  const ussId = sessionItem.userdata?.id;
  const canLike = isSessionValid() && ussId != null;

  const fetchRecipes = async () => {
    try {
      const response = await axios.get(`${VITE_API_URL}/api/recipe`);
      setRecipes(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (recipeId: number) => {
    try {
      await axios.post(`${VITE_API_URL}/api/like`, {
        recipe_id: recipeId,
        userId: ussId,
      });
      fetchRecipes();
    } catch (error) {
      console.error(`Error on axios : ${error}`);
      toast.error(t("toast_like_failed"));
    }
  };

  useEffect(() => {
    fetchRecipes();
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const totalSlides = Math.ceil(recipes.length / ITEMS_PER_PAGE);
  const showSwipeHint =
    recipes.length > 0 &&
    !customCarouselArrow(windowWidth) &&
    totalSlides > 1;

  if (loading) {
    return (
      <section className="space-y-8">
        <Skeleton className="h-10 w-48" variant="line" />
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <SkeletonRecipeCard key={i} />
          ))}
        </div>
      </section>
    );
  }

  if (recipes.length === 0) {
    return (
      <motion.section
        className="rounded-[2rem] border border-dashed border-border bg-surface/90 py-20 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <p className="text-muted">{t("no_recipes")}</p>
      </motion.section>
    );
  }

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <motion.h2
          className="section-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {t("explore")}
        </motion.h2>
        {showSwipeHint ? (
          <p className="text-sm text-muted">{t("swipe_to_see")}</p>
        ) : null}
      </div>

      <CarouselProvider
        naturalSlideWidth={100}
        naturalSlideHeight={125}
        totalSlides={totalSlides}
        isIntrinsicHeight
      >
        <Slider>
          {Array.from({ length: Math.max(totalSlides, 1) }).map((_, pageIndex) => (
            <Slide index={pageIndex} key={pageIndex}>
              <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {recipes
                  .slice(
                    pageIndex * ITEMS_PER_PAGE,
                    pageIndex * ITEMS_PER_PAGE + ITEMS_PER_PAGE
                  )
                  .map((recipe, index) => (
                    <motion.article
                      key={recipe.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className={cn(
                        "group flex h-[26.5rem] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card",
                        "transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                      )}
                    >
                      <div className="relative h-40 shrink-0 overflow-hidden bg-stone-200">
                        <img
                          src={`${VITE_API_URL}/api/images/${recipe.image_url}`}
                          alt=""
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                        />
                        <span className="absolute left-3 top-3 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-surface/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink shadow-sm ring-1 ring-border backdrop-blur-sm text-white">
                          {recipe.category}
                        </span>
                      </div>

                      <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
                        <Link
                          to={`/recipe/${recipe.id}`}
                          className="block min-h-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                        >
                          <h3 className="line-clamp-2 min-h-[2.75rem] font-display text-lg font-semibold leading-snug tracking-tight text-ink transition group-hover:text-primary">
                            {recipe.title}
                          </h3>
                        </Link>

                        <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-[13px] leading-relaxed text-muted">
                          {recipe.description?.trim()
                            ? recipe.description
                            : "\u00a0"}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 text-[11px] font-semibold text-muted ring-1 ring-border">
                            <Clock className="h-3 w-3 shrink-0 text-primary" aria-hidden />
                            {recipe.cook_time} {t("minutes")}
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                              difficultyPillClass(recipe.difficulty)
                            )}
                          >
                            {t(recipe.difficulty)}
                          </span>
                        </div>

                        <p className="mt-3 flex min-h-[1.25rem] items-center gap-1.5 truncate text-xs text-muted">
                          <User className="h-3.5 w-3.5 shrink-0 text-primary/70" aria-hidden />
                          <span className="truncate">
                            <span className="font-medium text-ink/80">{t("by")}</span>{" "}
                            {recipe.username}
                          </span>
                        </p>

                        <div
                          className={cn(
                            "mt-auto flex items-center gap-3 border-t border-border pt-3",
                            canLike ? "justify-between" : "justify-end"
                          )}
                        >
                          {canLike ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleLike(recipe.id);
                              }}
                            >
                              <button
                                type="submit"
                                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-medium text-ink transition hover:bg-paper"
                              >
                                {recipe.userLikeId.includes(ussId) ? (
                                  <Heart
                                    className="h-5 w-5 fill-red-500 text-red-500"
                                    aria-hidden
                                  />
                                ) : (
                                  <Heart className="h-5 w-5 text-red-500" aria-hidden />
                                )}
                                <span className="tabular-nums text-muted">
                                  {recipe.total_likes}
                                </span>
                              </button>
                            </form>
                          ) : null}

                          <Link
                            to={`/recipe/${recipe.id}`}
                            className="shrink-0 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition hover:brightness-105"
                          >
                            {t("learn_more")}
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  ))}
              </div>
            </Slide>
          ))}
        </Slider>
        <ButtonCarousel dataLenght={recipes.length} />
      </CarouselProvider>
    </section>
  );
};

export default RecipeCard;
