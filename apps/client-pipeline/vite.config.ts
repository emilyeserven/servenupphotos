import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react(), tailwindcss()],
  resolve: {
    alias: {
      // The committed photo data, a package of its own (@servenup/photo-data). An alias too, because
      // Vite's import.meta.glob takes only paths and aliases, not package names.
      "@servenup/photo-data": path.resolve(import.meta.dirname, "../portfolio/src/data"),
    },
    // shared/'s files take these from this app, so there's one React and one router.
    dedupe: [
      "react",
      "react-dom",
      "@tanstack/react-router",
      "radix-ui",
      "lucide-react",
      "clsx",
      "tailwind-merge",
      "class-variance-authority",
      "date-fns",
      "react-day-picker",
      "@vis.gl/react-maplibre",
      "maplibre-gl",
      "react-markdown",
      "remark-breaks",
    ],
  },
  server: {
    // In dev, the BFF (bff-pipeline) runs separately; in prod it serves this build itself.
    // BFF_URL is set by docker-compose.dev.yml, where the BFF is another container.
    proxy: {
      "/api": process.env.BFF_URL ?? "http://localhost:8080",
    },
  },
});
