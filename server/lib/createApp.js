import express from "express";
import cors from "cors";

export function createCorsOptions() {
  const FRONTEND_URL = process.env.FRONTEND_URL;
  return {
    origin: [
      "https://lamba-lia.vercel.app",
      FRONTEND_URL,
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ].filter(Boolean),
    optionsSuccessStatus: 200,
  };
}

/** Express app with CORS + JSON (use for each microservice). */
export function createHttpApp() {
  const app = express();
  app.use(cors(createCorsOptions()));
  app.use(express.json({ limit: "20mb" }));
  return app;
}
