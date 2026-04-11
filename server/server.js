/**
 * Default API: single process on PORT (3001) — same URL the SPA expects.
 * For gateway + split services: `npm run start:services` (then gateway on GATEWAY_PORT).
 */
import "./bootstrap.js";
import { buildMonolithApp } from "./lib/buildMonolithApp.js";

const PORT = Number(process.env.PORT) || 3001;
const app = buildMonolithApp();
app.listen(PORT, () => {
  console.log(`[api] http://localhost:${PORT}`);
});
