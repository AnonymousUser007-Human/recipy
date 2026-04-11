import "dotenv/config";
import express from "express";
import cors from "cors";
import { createProxyMiddleware } from "http-proxy-middleware";
import { createCorsOptions } from "../lib/createApp.js";

const GATEWAY_PORT = Number(process.env.GATEWAY_PORT) || 3001;
const USER_URL = process.env.USER_SERVICE_URL || "http://127.0.0.1:3002";
const RECIPE_URL = process.env.RECIPE_SERVICE_URL || "http://127.0.0.1:3003";
const ADMIN_URL = process.env.ADMIN_SERVICE_URL || "http://127.0.0.1:3004";

const app = express();
app.use(cors(createCorsOptions()));
app.disable("x-powered-by");

app.get("/api/health", (_, res) => {
  res.json({ service: "gateway", user: USER_URL, recipe: RECIPE_URL, admin: ADMIN_URL });
});

const adminProxy = createProxyMiddleware({
  target: ADMIN_URL,
  changeOrigin: true,
});
const recipeProxy = createProxyMiddleware({
  target: RECIPE_URL,
  changeOrigin: true,
});
const userProxy = createProxyMiddleware({
  target: USER_URL,
  changeOrigin: true,
});

app.use("/api/admin", adminProxy);
app.use("/api/recipe", recipeProxy);
app.use("/api/category", recipeProxy);
app.use("/api/ingredient", recipeProxy);
app.use("/api/like", recipeProxy);
app.use("/api/trendings", recipeProxy);
app.use("/api/images", recipeProxy);
app.use("/api/upload-image", recipeProxy);
app.use("/api/user", userProxy);
app.use("/api/slides", userProxy);

app.listen(GATEWAY_PORT, () => {
  console.log(`[gateway] http://localhost:${GATEWAY_PORT} → user ${USER_URL}, recipe ${RECIPE_URL}, admin ${ADMIN_URL}`);
});
