// Checks that every /api route the Go backend or the BFF answers has a screenshot fixture, so `pnpm shot`
// can show every page without a backend (see the `add-pipeline-endpoint` skill). A route
// with a path parameter, such as `GET /places/{id}/area`, counts as covered by a fixture for any
// value, such as `GET /api/places/dotonbori/area`. It also checks that every route follows the
// route shape rules in scripts/route-shapes.mjs. Exits 1 and lists the routes without a fixture
// and the routes that break a rule.
//
// The routes are read from the Go source of apps/be-pipeline/internal/httpapi and of each plugin's Go
// part (plugins/*/be-pipeline), every way one is written there (scripts/go-routes.mjs), and from the
// `app.get("/path", …)` lines in apps/bff-pipeline/src/routes (docs/bff-routes.md); the fixtures
// from scripts/fixtures (merged by scripts/screenshot-fixtures.mjs).
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { goRoutes } from "../go-routes.mjs";
import { routeShapeProblems } from "../route-shapes.mjs";
import { defaultFixtures } from "../screenshot-fixtures.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const HTTPAPI = path.join(root, "apps/be-pipeline/internal/httpapi");
const BFF_ROUTES = path.join(root, "apps/bff-pipeline/src/routes");

/**
 * Routes `pnpm shot` answers on its own, or that only the real BFF can answer, so they need no
 * fixture: the health check, the offline copy's thumbnails (drawn as placeholders in
 * screenshot.mjs), an original JPEG download and a resized version, which answers an image that
 * `pnpm shot` draws as a placeholder anyway.
 */
const WITHOUT_FIXTURE = new Set([
  "GET /health",
  "GET /hello",
  "GET /thumbnails",
  "GET /photos/original",
  "POST /photos/versions/{version}",
  // The BFF relays a rail or bus map look-up here from /api/transit/…, whose fixtures answer it.
  "GET /trips/transit/lines",
  "GET /trips/transit/lines/{id}/stops",
  "GET /trips/transit/lines/{id}/track",
]);

/** The plugins' folder, whose Go parts register routes too. */
const PLUGINS = path.join(root, "plugins");

/** A Fastify route line in the BFF, such as `app.get("/areas", …)`; the catch-all relay's `app.all` isn't one. */
const BFF_ROUTE_LINE = /app\.(get|post|put|delete|patch)\("(\/[^"]+)"/g;

/** The `METHOD /path` routes one BFF route file answers, with `:id` parameters written `{id}` as Go writes them. */
function bffRoutesIn(source) {
  return [...source.matchAll(BFF_ROUTE_LINE)].map(
    ([, method, route]) => `${method.toUpperCase()} ${route.replace(/:(\w+)/g, "{$1}")}`,
  );
}

/** Every `METHOD /path` the BFF answers itself instead of relaying it. */
async function bffRoutes() {
  const names = (await readdir(BFF_ROUTES)).filter((name) => name.endsWith(".ts"));
  const sources = await Promise.all(
    names.map((name) => readFile(path.join(BFF_ROUTES, name), "utf8")),
  );
  return sources.flatMap(bffRoutesIn);
}

/** Whether the file is Go source the router could register routes in (not a test). */
function registersRoutes(name) {
  return name.endsWith(".go") && !name.endsWith("_test.go");
}

/** The Go files in dir that could register routes. */
async function routeFiles(dir) {
  if (!existsSync(dir)) return [];
  return (await readdir(dir)).filter(registersRoutes).map((name) => path.join(dir, name));
}

/** Every plugin's Go part, such as plugins/post-to-instagram/be-pipeline. */
async function pluginGoParts() {
  if (!existsSync(PLUGINS)) return [];
  return (await readdir(PLUGINS)).map((plugin) => path.join(PLUGINS, plugin, "be-pipeline"));
}

/** Every `METHOD /path` the backend's route files and its plugins register. */
async function backendRoutes() {
  const dirs = [HTTPAPI, ...(await pluginGoParts())];
  const files = (await Promise.all(dirs.map(routeFiles))).flat();
  const found = await Promise.all(
    files.map(async (file) => {
      // A plugin's file is plugins/<id>/be-pipeline/<name>.go, so its ID is two folders up.
      const pluginId = path.basename(path.dirname(path.dirname(file)));
      return goRoutes(await readFile(file, "utf8"), pluginId).map(({ route }) => route);
    }),
  );
  return [...new Set(found.flat())].toSorted();
}

/** A regular expression matching the fixture keys that answer the route, with `/api` in front. */
function routePattern(route) {
  const [method, pattern] = route.split(" ");
  const escaped = pattern
    .split("/")
    .map((part) => (/^\{.+\}$/.test(part) ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("/");
  return new RegExp(`^${method} /api${escaped}$`);
}

const routes = [...new Set([...(await backendRoutes()), ...(await bffRoutes())])].toSorted();
const fixtureKeys = Object.keys(defaultFixtures());
const missing = routes.filter(
  (route) =>
    !WITHOUT_FIXTURE.has(route) && !fixtureKeys.some((key) => routePattern(route).test(key)),
);
const misshapen = routeShapeProblems(routes);

if (missing.length > 0) {
  console.error("These backend routes have no fixture in scripts/fixtures/<area>.mjs:");
  for (const route of missing) console.error(`  ${route}`);
  console.error(
    "Add one for each (or list it in WITHOUT_FIXTURE in scripts/checks/fixtures.mjs if `pnpm shot` can never need it).",
  );
}
if (misshapen.length > 0) {
  console.error("These backend routes break the route shape rules (add-pipeline-endpoint skill):");
  for (const problem of misshapen) console.error(`  ${problem}`);
}
if (missing.length > 0 || misshapen.length > 0) process.exit(1);
console.log(
  `Every backend route has a screenshot fixture (${fixtureKeys.length} fixtures) and follows the route shape rules.`,
);
