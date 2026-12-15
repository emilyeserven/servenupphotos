// Reads the routes a Go source adds, for the scripts that list them: the fixtures check
// (scripts/checks/fixtures.mjs) and the API routes reference (scripts/reference/api-routes.mjs).
// A route is written one of three ways in the backend and its plugins, and each is read here so
// neither script misses one:
//
// - `mux.HandleFunc("GET /x", …)` in the host, or `r.HandleFunc` / `r.HandleLLM` in a plugin.
// - `plugin.EntryRoutes[T]{ …, Path: "/x" }`, which adds `PUT /x/{id}` and `DELETE /x/{id}`.
// - A map of patterns to handlers, `"GET /x": s.handleX,`, added in a loop, as Hermes does.

/** A route registration: `mux.HandleFunc("GET /x", …)` or a plugin's `r.HandleFunc` / `r.HandleLLM`. */
const CALL =
  /\b(?:mux|r)\.(Handle(?:Func|LLM)?)\("((?:GET|POST|PUT|DELETE|PATCH) [^"]+)",?\s*([^\n]*)/g;

/** A plugin's entry routes with their `Path`, written as a string or as `"/" + ID`. */
const ENTRY_ROUTES = /\bEntryRoutes\[\w+\]\{[^}]*?\bPath:\s*(?:"\/"\s*\+\s*ID\b|"(\/[^"]+)")/g;

/** A pattern that is a map's key, such as `"GET /hermes/settings": s.handleSettings,`. */
const MAP_KEY = /^\s*"((?:GET|POST|PUT|DELETE|PATCH) \/[^"]+)":/gm;

/**
 * The routes a Go source adds, each as its `METHOD /path` pattern and whether it's an LLM
 * feature, refused while the LLM features are off (docs/llm-features.md). `pluginId` is the
 * plugin's ID for a plugin's source, which `"/" + ID` in an entry route's path stands for.
 */
export function goRoutes(text, pluginId) {
  const calls = [...text.matchAll(CALL)].map(([, how, route, rest]) => ({
    route,
    llm: how === "HandleLLM" || rest.includes("requireLLM("),
  }));
  const entries = [...text.matchAll(ENTRY_ROUTES)].flatMap(([, written]) => {
    const base = written ?? `/${pluginId}`;
    return [
      { route: `PUT ${base}/{id}`, llm: false },
      { route: `DELETE ${base}/{id}`, llm: false },
    ];
  });
  const keys = [...text.matchAll(MAP_KEY)].map(([, route]) => ({ route, llm: false }));
  return [...calls, ...entries, ...keys];
}
