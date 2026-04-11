import { fileURLToPath } from "url";
import "../../bootstrap.js";
import { createHttpApp } from "../../lib/createApp.js";
import { registerAdminRoutes } from "../../routes/AdminRoutes.js";

const PORT = Number(process.env.ADMIN_SERVICE_PORT) || 3004;

export function buildAdminServiceApp() {
  const app = createHttpApp();
  registerAdminRoutes(app);
  app.get("/api/health", (_, res) => res.json({ service: "admin" }));
  return app;
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const app = buildAdminServiceApp();
  app.listen(PORT, () => console.log(`[admin-service] http://localhost:${PORT}`));
}
