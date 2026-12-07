import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { physical, rootRoute } from "@tanstack/virtual-file-routes";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { normalizeBasePath } from "@servenup/bff-pipeline/base-path";

// The plugin and slot lists (src/utils/plugins.gen.ts, src/constants/slots.gen.ts) are git-ignored,
// so they're written here before Vite reads them (docs/generated-files.md).
execFileSync(
  process.execPath,
  [path.resolve(import.meta.dirname, "../../scripts/plugins-gen.mjs"), "--lists"],
  {
    stdio: "inherit",
  },
);

/** The pipeline's own pages, which the router plugin reads. */
const ROUTES = path.resolve(import.meta.dirname, "src/routes");

/**
 * Each plugin's pages folder (`plugins/<id>/client-pipeline/src/routes`), from the pipeline's
 * routes folder, for every plugin that has one. Their pages join the pipeline's route tree, each
 * under `/<plugin id>/`, and `__root.tsx` turns a page away while its plugin is off
 * (docs/plugin-architecture.md).
 */
function pluginPages(): string[] {
  const plugins = path.resolve(import.meta.dirname, "../../plugins");
  return readdirSync(plugins, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => path.join(plugins, e.name, "client-pipeline/src/routes"))
    .filter((dir) => existsSync(dir))
    .map((dir) => path.relative(ROUTES, dir));
}

/** The pipeline's pages with every plugin's pages merged in at the top level. */
const routes = rootRoute("__root.tsx", [
  physical("", "."),
  ...pluginPages().map((dir) => physical("", dir)),
]);

/**
 * The sub-path the pipeline is served under, from BASE_URL, such as "/photo-pipeline/"; "/" when
 * it's unset. Vite writes it into the built page's asset links and `import.meta.env.BASE_URL`,
 * which the router's basepath and every API address start with (docs/base-path.md).
 */
const base = normalizeBasePath(process.env.BASE_URL);

export default defineConfig({
  base,
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true, virtualRouteConfig: routes }),
    react(),
    tailwindcss(),
  ],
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
    // Under a sub-path, the client asks for <base>api/…, which reaches the BFF without the sub-path.
    proxy: {
      [`${base}api`]: {
        target: process.env.BFF_URL ?? "http://localhost:8080",
        rewrite: (path) => path.slice(base.length - 1),
      },
    },
  },
});
