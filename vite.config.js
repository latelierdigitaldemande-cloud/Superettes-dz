import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Configuration Vite standard.
// En local, "vercel dev" prendra en charge le proxy vers /api/*.
// En production sur Vercel, le build statique et les fonctions serverless
// cohabitent automatiquement (voir vercel.json).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
