import { fileURLToPath } from "url";
import "../../bootstrap.js";
import { createHttpApp } from "../../lib/createApp.js";
import { registerUserRoutes } from "../../routes/UserRoutes.js";
import { registerSlideRoutes } from "../../routes/SlideRoutes.js";

const PORT = Number(process.env.USER_SERVICE_PORT) || 3002;

export function buildUserServiceApp() {
  const app = createHttpApp();
  registerUserRoutes(app);
  registerSlideRoutes(app);
  app.get("/api/health", (_, res) => res.json({ service: "user" }));
  return app;
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const app = buildUserServiceApp();
  app.listen(PORT, () => console.log(`[user-service] http://localhost:${PORT}`));
}
