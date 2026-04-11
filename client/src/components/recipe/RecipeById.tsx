import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import ClientLayout from "../../layout/ClientLayout";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Clock, ChefHat, Gauge } from "lucide-react";
import VITE_API_URL from "../env/envKey";
import { Skeleton } from "../ui/Skeleton";

interface Recipe {
  id: number;
  title: string;
  description: string;
  prep_time: number;
  cook_time: number;
  difficulty: string;
  image: string;
  category_id: number;
  category: string;
  tags: { name: string };
  ingredients: { name: string; quantity: string }[];
  instructions: string[];
}

function RecipeById() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [tab, setTab] = useState<"ingredients" | "instructions">("ingredients");
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const response = await axios.get(`${VITE_API_URL}/api/recipe/${id}`);
        setRecipe(response.data);
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.message);
        } else {
          setError("An unknown error occurred");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchRecipe();
  }, [id]);

  if (loading) {
    return (
      <ClientLayout>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="space-y-4">
            <Skeleton className="aspect-[4/3] w-full rounded-[2rem]" />
            <Skeleton className="h-10 w-3/4" variant="line" />
            <Skeleton className="h-4 w-full" variant="line" />
            <Skeleton className="h-4 w-5/6" variant="line" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-14 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        </div>
      </ClientLayout>
    );
  }

  if (error) {
    return (
      <ClientLayout>
        <div className="rounded-[2rem] border border-red-200 bg-red-50 px-8 py-10 text-center text-red-900">
          <p className="font-medium">
            {t("error")}: {error}
          </p>
        </div>
      </ClientLayout>
    );
  }

  if (!recipe) {
    return (
      <ClientLayout>
        <div className="rounded-[2rem] border border-border bg-surface px-8 py-14 text-center text-muted">
          <p>{t("recipe_not_found")}</p>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
      <motion.div
        className="grid gap-12 lg:grid-cols-2 lg:gap-16"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex flex-col gap-6">
          <div className="overflow-hidden rounded-[2rem] border border-border bg-surface shadow-card">
            <img
              src={`${VITE_API_URL}/api/images/${recipe.image}`}
              alt={recipe.title}
              className="h-56 w-full object-cover sm:h-72 lg:h-96"
            />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            {recipe.title}
          </h1>
          <p className="text-base leading-relaxed text-muted lg:text-lg">
            {recipe.description}
          </p>
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6 text-sm shadow-sm">
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 shrink-0 text-primary" />
              <span className="text-muted">{t("prep_time")}:</span>
              <span className="font-semibold text-ink">
                {recipe.prep_time} {t("minutes")}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ChefHat className="h-4 w-4 shrink-0 text-primary" />
              <span className="text-muted">{t("cook_time")}:</span>
              <span className="font-semibold text-ink">
                {recipe.cook_time} {t("minutes")}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Gauge className="h-4 w-4 shrink-0 text-primary" />
              <span className="text-muted">{t("difficulty")}:</span>
              <span className="font-semibold text-ink">{t(recipe.difficulty)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex gap-1 rounded-2xl border border-border bg-paper p-1.5">
            <button
              type="button"
              className={`flex-1 rounded-xl py-3 text-sm font-semibold transition ${
                tab === "ingredients"
                  ? "bg-surface text-primary shadow-sm ring-1 ring-border"
                  : "text-muted hover:text-ink"
              }`}
              onClick={() => setTab("ingredients")}
            >
              {t("ingredients")}
            </button>
            <button
              type="button"
              className={`flex-1 rounded-xl py-3 text-sm font-semibold transition ${
                tab === "instructions"
                  ? "bg-surface text-primary shadow-sm ring-1 ring-border"
                  : "text-muted hover:text-ink"
              }`}
              onClick={() => setTab("instructions")}
            >
              {t("instructions")}
            </button>
          </div>

          {tab === "ingredients" ? (
            <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-card">
              <h2 className="mb-6 font-display text-xl font-semibold text-ink">
                {t("ingredients")} ({t("name")} — {t("quantity")})
              </h2>
              <ul className="space-y-4">
                {recipe.ingredients.map((ingredient, index) => (
                  <li
                    key={index}
                    className="flex justify-between gap-4 border-b border-border pb-4 text-sm last:border-0 last:pb-0"
                  >
                    <span className="text-ink">{ingredient.name}</span>
                    <span className="font-medium text-muted">{ingredient.quantity}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-card">
              <h2 className="mb-6 font-display text-xl font-semibold text-ink">{t("instructions")}</h2>
              <ol className="space-y-5">
                {recipe.instructions.map((instruction, index) => (
                  <li
                    key={index}
                    className="flex gap-4 text-sm leading-relaxed text-ink"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {index + 1}
                    </span>
                    <span className="pt-1">{instruction}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </motion.div>
    </ClientLayout>
  );
}

export default RecipeById;
