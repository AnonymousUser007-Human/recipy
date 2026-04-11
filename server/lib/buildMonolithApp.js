/**
 * Single Express app with all route modules (for integration tests or emergency single-process run).
 * Prefer gateway + microservices in production-style setups.
 */
import { createHttpApp } from "./createApp.js";
import { registerUserRoutes } from "../routes/UserRoutes.js";
import { registerSlideRoutes } from "../routes/SlideRoutes.js";
import { registerAdminRoutes } from "../routes/AdminRoutes.js";
import { registerCategoryRoutes } from "../routes/CategoryRoutes.js";
import { registerIngredientRoutes } from "../routes/IngredientRoutes.js";
import { registerLikeRoutes } from "../routes/LikeRoutes.js";
import { registerRecipeRoutes } from "../routes/RecipeRoutes.js";

export function buildMonolithApp() {
  const app = createHttpApp();
  registerUserRoutes(app);
  registerSlideRoutes(app);
  registerAdminRoutes(app);
  registerCategoryRoutes(app);
  registerIngredientRoutes(app);
  registerLikeRoutes(app);
  registerRecipeRoutes(app);
  app.get("/", (_, res) => res.status(200).send("ALIVE"));
  app.get("/api/health", (_, res) => res.json({ mode: "monolith" }));
  return app;
}
