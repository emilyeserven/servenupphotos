import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { mapPreviewPages } from "./map-preview/pages.ts";
import { photoPreviewPages } from "./photo-previews.ts";
import { privatePhotoNotes, shownOriginals } from "./private-notes.ts";
import { publishedBooksPlugin } from "./published-books-plugin.ts";

const root = path.resolve(import.meta.dirname, "../..");
/** How long after one refresh the next page load waits before refreshing again. */
const REFRESH_EVERY_MS = 10_000;

/**
 * In dev, refreshes the local photo, place and localization data from the photo pipeline, when
 * it's running, before serving each page load (at most every 10 seconds), so a reload shows what
 * was just saved in the pipeline. See scripts/combine-photo-data.mjs.
 */
function localPhotoData(): Plugin {
  let last = 0;
  const refresh = promisify(execFile).bind(null, process.execPath, [
    path.join(root, "scripts/combine-photo-data.mjs"),
    "--pipeline-only",
    "--quiet",
  ]);
  return {
    name: "local-photo-data",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (!req.headers.accept?.includes("text/html") || Date.now() - last < REFRESH_EVERY_MS) {
          return next();
        }
        last = Date.now();
        refresh({ cwd: root })
          .catch((err: Error) => server.config.logger.warn(`Local photo data: ${err.message}`))
          .finally(next);
      });
    },
  };
}

// Served from the root of the custom domain https://servenupphotos.net on GitHub Pages.
export default defineConfig({
  base: "/",
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    localPhotoData(),
    // Photographer-only notes stay in the pipeline; see docs/photo-notes.md.
    privatePhotoNotes(),
    // Whether the site menu lists Raw vs Edited; see docs/unedited-originals.md.
    shownOriginals(path.join(import.meta.dirname, "src/data/photos")),
    // The photo books on the portfolio's Books page; see docs/portfolio-books.md.
    publishedBooksPlugin(
      path.join(import.meta.dirname, "src/data/photobooks/PHOTOBOOKS.json"),
      root,
    ),
    // Pages at /photos/<id>/ whose link previews show the photo; see docs/photo-viewer.md.
    photoPreviewPages(path.join(import.meta.dirname, "src/data/photos/ALLPHOTOS.json")),
    // Pages at /maps/<kind>/<place>/ whose link previews show a map of the place, when
    // MAP_PREVIEWS=1; see docs/map-link-previews.md.
    mapPreviewPages(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      // Code both apps use (.claude/skills/plugin-architecture/SKILL.md), and the committed photo
      // data it reads, which every package may import.
      "@shared": path.resolve(import.meta.dirname, "../../shared"),
      "@data": path.resolve(import.meta.dirname, "./src/data"),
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
      "react-day-picker",
      "@vis.gl/react-maplibre",
      "maplibre-gl",
      "react-markdown",
      "remark-breaks",
    ],
  },
});
