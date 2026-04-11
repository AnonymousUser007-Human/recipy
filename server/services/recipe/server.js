import { fileURLToPath } from "url";
import "../../bootstrap.js";
import { createHttpApp } from "../../lib/createApp.js";
import { registerCategoryRoutes } from "../../routes/CategoryRoutes.js";
import { registerIngredientRoutes } from "../../routes/IngredientRoutes.js";
import { registerLikeRoutes } from "../../routes/LikeRoutes.js";
import { registerRecipeRoutes } from "../../routes/RecipeRoutes.js";

const PORT = Number(process.env.RECIPE_SERVICE_PORT) || 3003;

export function buildRecipeServiceApp() {
  const app = createHttpApp();
  registerCategoryRoutes(app);
  registerIngredientRoutes(app);
  registerLikeRoutes(app);
  registerRecipeRoutes(app);
  app.get("/api/health", (_, res) => res.json({ service: "recipe" }));
  return app;
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const app = buildRecipeServiceApp();
  app.listen(PORT, () => console.log(`[recipe-service] http://localhost:${PORT}`));
}
