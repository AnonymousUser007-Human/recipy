import { useEffect, useState } from "react";
import axios from "axios";
import { Heart, Tag, AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import {
  CarouselProvider,
  Slider,
  Slide,
  ButtonBack,
  ButtonNext,
} from "pure-react-carousel";
import "pure-react-carousel/dist/react-carousel.es.css";
import { motion } from "framer-motion";
import { customCarouselArrow } from "../recipe/customCarouselArrow";
import ClientLayout from "../../layout/ClientLayout";
import VITE_API_URL from "../env/envKey";
import { SkeletonRecipeCard } from "../ui/SkeletonRecipeCard";
import { Skeleton } from "../ui/Skeleton";
import toast from "react-hot-toast";
import { isSessionValid } from "../../auth/session";

interface Recipy {
  id: number;
  title: string;
  descritption: string;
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

interface Category {
  id: number;
  name: string;
}

const CategoryRecipe = () => {
  const { t } = useTranslation();
  const [recipies, setRecipies] = useState<Recipy[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const sessionItem = JSON.parse(sessionStorage.getItem("sessionData") ?? "{}");
  const ussId = sessionItem.userdata?.id;
  const canLike = isSessionValid() && ussId != null;
  const { id } = useParams();

  const fetchRecipesByCategory = async (catId: number) => {
    try {
      const response = await axios.get(
        `${VITE_API_URL}/api/recipe/category/${catId}`
      );
      setRecipies(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategory = async (catId: number) => {
    try {
      const response = await axios.get(`${VITE_API_URL}/api/category/${catId}`);
      setCategory(response.data);
    } catch (error) {
      console.error(`Error on axios : ${error}`);
    }
  };

  const handleLike = async (recipeId: number) => {
    try {
      await axios.post(`${VITE_API_URL}/api/like`, {
        recipe_id: recipeId,
        userId: ussId,
      });
      if (id) fetchRecipesByCategory(Number(id));
    } catch (error) {
      console.error(`Error on axios : ${error}`);
      toast.error(t("toast_like_failed"));
    }
  };

  useEffect(() => {
    if (id) fetchCategory(Number(id));
  }, [id]);

  useEffect(() => {
    if (id) fetchRecipesByCategory(Number(id));
  }, [id]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (loading) {
    return (
      <ClientLayout>
        <Skeleton className="mb-6 h-8 w-64" variant="line" />
        <div className="flex flex-wrap justify-center gap-4">
          {[0, 1, 2].map((i) => (
            <SkeletonRecipeCard key={i} />
          ))}
        </div>
      </ClientLayout>
    );
  }

  const itemsPerPage = 6;
  const totalSlides = Math.ceil(recipies.length / itemsPerPage) || 1;

  if (recipies.length === 0) {
    return (
      <ClientLayout>
        <motion.h1
          className="section-title mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {t("diff_recipe_category")} {category?.name}
        </motion.h1>
        <p className="rounded-[2rem] border border-dashed border-border bg-surface/90 py-16 text-center text-muted">
          {t("no_recipes")}
        </p>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
      <div className="flex flex-col">
        <motion.h1
          className="section-title mb-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {t("diff_recipe_category")} {category?.name}
        </motion.h1>
        {!customCarouselArrow(windowWidth) && recipies.length > 0 && (
          <p className="mb-4 flex items-center gap-2 text-sm text-muted">
            <AlertCircle className="h-4 w-4 text-primary" />
            {t("swipe_to_see")}
          </p>
        )}
        <CarouselProvider
          naturalSlideWidth={100}
          naturalSlideHeight={125}
          totalSlides={totalSlides}
          isIntrinsicHeight
        >
          <Slider>
            {Array.from({ length: totalSlides }).map((_, pageIndex) => (
              <Slide index={pageIndex} key={pageIndex}>
                <div className="flex flex-wrap justify-center gap-6 p-1 md:justify-evenly">
                  {recipies
                    .slice(
                      pageIndex * itemsPerPage,
                      pageIndex * itemsPerPage + itemsPerPage
                    )
                    .map((recipe) => (
                      <motion.article
                        key={recipe.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="card-surface group m-2 flex h-max w-full max-w-sm flex-col sm:w-72 lg:w-80"
                      >
                        <img
                          src={`${VITE_API_URL}/api/images/${recipe.image_url}`}
                          alt=""
                          className="h-52 w-full object-cover md:h-44"
                        />
                        <div className="flex flex-1 flex-col space-y-3 p-5">
                        <Link to={`/recipe/${recipe.id}`} className="space-y-2">
                          <p className="line-clamp-2 font-display text-lg font-semibold leading-snug text-ink">
                            {recipe.title}
                          </p>
                          <span className="inline-flex text-sm font-semibold text-primary underline-offset-4 group-hover:underline">
                            {t("learn_more")}
                          </span>
                        </Link>
                        <div className="flex w-full justify-between border-t border-border pt-3">
                          <p className="flex items-center gap-1.5 text-sm text-muted">
                            <Tag className="h-4 w-4 text-primary/70" aria-hidden />
                            <span>{recipe.category}</span>
                          </p>
                        </div>
                        <div className="flex flex-col gap-1 text-sm text-muted">
                          <p>
                            <span className="font-medium text-ink">{t("cook_time")}</span>
                            {" · "}
                            {recipe.cook_time} Min
                          </p>
                          <p>
                            <span className="font-medium text-ink">{t("difficulty")}</span>
                            {" · "}
                            {t(recipe.difficulty)}
                          </p>
                          {canLike ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleLike(recipe.id);
                              }}
                            >
                              <button
                                type="submit"
                                className="mt-1 flex items-center gap-1.5 rounded-xl px-1 py-1 text-ink transition hover:bg-paper"
                              >
                                {recipe.userLikeId.includes(ussId) ? (
                                  <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                                ) : (
                                  <Heart className="h-5 w-5 text-red-500" />
                                )}
                                <span className="text-sm tabular-nums">{recipe.total_likes}</span>
                              </button>
                            </form>
                          ) : (
                            <div
                              className="mt-2 flex items-center gap-1 text-muted"
                              title={t("login_to_like")}
                            >
                              <Heart className="h-5 w-5" />
                              <span className="text-sm tabular-nums">{recipe.total_likes}</span>
                            </div>
                          )}
                        </div>
                        </div>
                      </motion.article>
                    ))}
                </div>
              </Slide>
            ))}
          </Slider>
          {totalSlides > 1 && (
            <div className="mt-8 flex w-full justify-center gap-4 sm:hidden">
              <div className="rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-paper">
                <ButtonBack>{t("back")}</ButtonBack>
              </div>
              <div className="rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-paper">
                <ButtonNext>{t("next")}</ButtonNext>
              </div>
            </div>
          )}
        </CarouselProvider>
      </div>
    </ClientLayout>
  );
};

export default CategoryRecipe;
