import axios from "axios";
import VITE_API_URL from "../components/env/envKey";

export const http = axios.create({
  baseURL: VITE_API_URL,
});

http.interceptors.request.use((config) => {
  const raw = sessionStorage.getItem("sessionData");
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { token?: string };
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    } catch {
      /* ignore */
    }
  }
  return config;
});
