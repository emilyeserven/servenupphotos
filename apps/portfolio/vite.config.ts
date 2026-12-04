import { execFile, execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { physical, rootRoute } from "@tanstack/virtual-file-routes";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { mapPreviewPages } from "#map-preview/pages.ts";
import { photoPreviewPages } from "./photo-previews.ts";
import { privatePhotoNotes, shownOriginals } from "./private-notes.ts";
import { publishedBooksPlugin } from "./published-books-plugin.ts";

const root = path.resolve(import.meta.dirname, "../..");

// The plugin list (src/utils/plugins.gen.ts) is git-ignored, so it's written here before Vite reads
// it, with only the plugins switched on in the photo data (docs/generated-files.md).
execFileSync(process.execPath, [path.join(root, "scripts/plugins-gen.mjs"), "--lists"], {
  stdio: "inherit",
});

/** The portfolio's own pages, which the router plugin reads. */
const ROUTES = path.resolve(import.meta.dirname, "src/routes");

/** Each plugin's portfolio part (`plugins/<id>/portfolio`), for every plugin that has one. */
function pluginParts(): string[] {
  const plugins = path.join(root, "plugins");
  return readdirSync(plugins, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => path.join(plugins, e.name, "portfolio"))
    .filter((dir) => existsSync(dir));
}

/**
 * The portfolio's pages with every plugin's portfolio pages (`src/routes/`) merged in at the top
 * level, each under `/<plugin id>`, so the route tree stays the same whichever plugins are on;
 * `__root.tsx` turns a page away while its plugin is off (docs/plugin-architecture.md).
 */
const routes = rootRoute("__root.tsx", [
  physical("", "."),
  ...pluginParts()
    .map((part) => path.join(part, "src/routes"))
    .filter((dir) => existsSync(dir))
    .map((dir) => physical("", path.relative(ROUTES, dir))),
]);

/**
 * The Vite plugins plugins' portfolio parts add, from each one's `vite.ts` (its default export, a
 * function returning a Vite plugin), such as the Bio plugin's `virtual:bio`, the bio read at build
 * time.
 */
async function pluginVitePlugins(): Promise<Plugin[]> {
  const files = pluginParts()
    .map((part) => path.join(part, "vite.ts"))
    .filter((file) => existsSync(file));
  const loaded = await Promise.all(
    files.map(async (file) => {
      const mod = (await import(pathToFileURL(file).href)) as { default: (root: string) => Plugin };
      return mod.default(root);
    }),
  );
  return loaded;
}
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
    tanstackRouter({ target: "react", autoCodeSplitting: true, virtualRouteConfig: routes }),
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
    ...(await pluginVitePlugins()),
  ],
  resolve: {
    alias: {
      // The committed photo data, a package of its own (@servenup/photo-data). An alias too, because
      // Vite's import.meta.glob takes only paths and aliases, not package names.
      "@servenup/photo-data": path.resolve(import.meta.dirname, "./src/data"),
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
