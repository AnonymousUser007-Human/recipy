import "dotenv/config";
import { runRbacBootstrap } from "./database/rbacBootstrap.js";

await runRbacBootstrap();
