import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface CategoryItem {
  id: number;
  name: string;
}

interface Props {
  categories: CategoryItem[];
}

const Category = ({ categories }: Props) => {
  const { t } = useTranslation();

  return (
    <div className="w-full space-y-6">
      <motion.h2
        className="section-title"
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.25 }}
      >
        {t("top_five_categories")}
      </motion.h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {categories.map((category, index) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.22, delay: index * 0.04 }}
          >
            <Link to={`/recipe/category/${category.id}`} className="block h-full">
              <div className="group flex h-full min-h-[4rem] items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-5 py-4 shadow-sm transition hover:border-primary/35 hover:shadow-card">
                <span className="text-sm font-semibold text-ink">
                  {category.name}
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden
                />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Category;
