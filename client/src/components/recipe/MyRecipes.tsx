import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { ChefHat, Loader2, Pencil, Plus, Trash2 } from "lucide-react";

import ClientLayout from "../../layout/ClientLayout";
import VITE_API_URL from "../env/envKey";
import { id as ussId } from "../auth/sessionData";
import { SkeletonRecipeCard } from "../ui/SkeletonRecipeCard";
import { Skeleton } from "../ui/Skeleton";
import { cn } from "../ui/cn";
import { parseCrudError } from "../../api/crudError";
import { CrudErrorModal } from "../ui/CrudErrorModal";

// --- Types & Constants ---

interface Recipe {
  id: number;
  title: string;
  category: string;
  image_url: string;
  difficulty: string;
}

const ANIMATION_VARIANTS = {
  container: {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  },
  item: {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 30 } },
  },
};

// --- Sub-Components ---

const DifficultyPill = ({ difficulty }: { difficulty: string }) => {
  const { t } = useTranslation();
  const d = difficulty?.toLowerCase() || "";
  
  const styles = {
    easy: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    hard: "bg-red-50 text-red-700 ring-red-100",
    medium: "bg-amber-50 text-amber-700 ring-amber-100",
  }[d] || "bg-zinc-50 text-zinc-700 ring-zinc-100";

  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", styles)}>
      {t(difficulty)}
    </span>
  );
};

// --- Main Component ---

const MyRecipes = () => {
  const { t } = useTranslation();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [crudModal, setCrudModal] = useState<{ title: string; message: string; details?: unknown } | null>(null);

  const fetchRecipes = useCallback(async () => {
    try {
      const { data } = await axios.get(`${VITE_API_URL}/api/recipe/user/${ussId}`);
      setRecipes(data);
    } catch (err) {
      console.error("Failed to fetch recipes", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRecipes(); }, [fetchRecipes]);

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      const { data } = await axios.delete(`${VITE_API_URL}/api/recipe/${deletingId}`);
      if (data?.isDeleted) {
        toast.success(t("recipe_deleted"));
        setRecipes((prev) => prev.filter((r) => r.id !== deletingId));
        setDeletingId(null);
      } else {
        toast.error(t("recipe_delete_failed"));
      }
    } catch (err) {
      const p = parseCrudError(err, t("recipe_delete_error"));
      if (!p.hasResponse) toast.error(t("crud_network_error"));
      else
        setCrudModal({
          title: t("crud_error_title"),
          message: p.message,
          details: p.details,
        });
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) return (
    <ClientLayout>
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => <SkeletonRecipeCard key={i} />)}
        </div>
      </div>
    </ClientLayout>
  );

  return (
    <ClientLayout>
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-12">
        
        {/* Header */}
        <header className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl">
              {t("myrecipes")}
            </h1>
            <p className="text-zinc-500">{t("myrecipes_subtitle")}</p>
          </div>
          <Link to="/recipe" className="flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800">
            <Plus size={18} />
            {t("create_new_recipe")}
          </Link>
        </header>

        {/* Content */}
        {recipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-200 py-24 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-50 text-zinc-400">
              <ChefHat size={32} />
            </div>
            <h2 className="text-xl font-semibold text-zinc-900">{t("no_recipes")}</h2>
            <p className="mt-1 text-zinc-500">{t("no_recipes_hint")}</p>
          </div>
        ) : (
          <motion.ul 
            className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
            variants={ANIMATION_VARIANTS.container}
            initial="hidden"
            animate="show"
          >
            {recipes.map((recipe) => (
              <motion.li key={recipe.id} variants={ANIMATION_VARIANTS.item as any} layout>
                <article className="group overflow-hidden rounded-2xl border border-zinc-100 bg-white transition-all hover:shadow-xl hover:shadow-zinc-200/50">
                  <Link to={`/recipe/${recipe.id}`} className="relative block aspect-[16/10] overflow-hidden">
                    <img 
                      src={`${VITE_API_URL}/api/images/${recipe.image_url}`} 
                      alt={recipe.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  
                  <div className="p-5">
                    <Link to={`/recipe/${recipe.id}`} className="text-lg font-bold text-zinc-900 hover:underline">
                      {recipe.title}
                    </Link>
                    
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{recipe.category}</span>
                      <DifficultyPill difficulty={recipe.difficulty} />
                    </div>

                    <div className="mt-6 flex items-center gap-2 border-t pt-4">
                      <Link to={`/recipe/edit/${recipe.id}`} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-50 py-2 text-sm font-bold text-zinc-700 transition hover:bg-zinc-100">
                        <Pencil size={14} /> {t("edit")}
                      </Link>
                      <button 
                        onClick={() => setDeletingId(recipe.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>

      {/* Delete Modal */}
      <AnimatePresence>
        {deletingId && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/20 p-6 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div 
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            >
              <h3 className="text-lg font-bold text-zinc-900">{t("delete_permanently")}</h3>
              <p className="mt-2 text-sm text-zinc-500">{t("confirm_delete_recipe")}</p>
              
              <div className="mt-8 flex gap-3">
                <button 
                  disabled={isDeleting}
                  onClick={() => setDeletingId(null)}
                  className="flex-1 rounded-xl border border-zinc-200 py-3 text-sm font-bold text-zinc-600 hover:bg-zinc-50"
                >
                  {t("cancel")}
                </button>
                <button 
                  disabled={isDeleting}
                  onClick={handleDelete}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-bold text-white hover:bg-red-700"
                >
                  {isDeleting ? <Loader2 className="animate-spin" size={16} /> : t("remove")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <CrudErrorModal
        open={crudModal != null}
        title={crudModal?.title ?? ""}
        message={crudModal?.message ?? ""}
        details={crudModal?.details}
        onClose={() => setCrudModal(null)}
        closeLabel={t("close")}
      />
    </ClientLayout>
  );
};

export default MyRecipes;