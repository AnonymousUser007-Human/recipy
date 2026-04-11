import "dotenv/config";
import cron from "node-cron";
import { runRbacBootstrap } from "./database/rbacBootstrap.js";
import { getPool } from "./database/mysqlPool.js";

await runRbacBootstrap();

// Keep-alive query every 10 minutes
cron.schedule("*/10 * * * *", async () => {
  try {
    await getPool().query("SELECT 1");
    console.log("✅ DB keep-alive ping sent");
  } catch (err) {
    console.error("DB keep-alive failed:", err);
  }
});
