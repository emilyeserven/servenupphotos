// The API routes reference: every route the Go backend answers, the host's by area and each
// plugin's, with the LLM features marked.
import path from "node:path";
import { goFiles, pluginIds, pluginLink, read } from "../reference-source.mjs";

/** A route registration: `mux.HandleFunc("GET /x", …)` or a plugin's `r.HandleFunc` / `r.HandleLLM`. */
const ROUTE =
  /\b(?:mux|r)\.(Handle(?:Func|LLM)?)\("((?:GET|POST|PUT|DELETE|PATCH) [^"]+)",?\s*([^\n]*)/g;

/** The routes in a Go source, each as its pattern with " (LLM)" after an LLM feature's. */
function routesIn(text) {
  return [...text.matchAll(ROUTE)].map(([, how, route, rest]) => {
    const llm = how === "HandleLLM" || rest.includes("requireLLM(");
    return `\`${route}\`${llm ? " (LLM)" : ""}`;
  });
}

/** The host's routes, one line per `routes_<area>.go`. */
async function hostLines() {
  const dir = "apps/be-pipeline/internal/httpapi";
  const files = (await goFiles(dir)).filter((f) => /\/routes_\w+\.go$/.test(f));
  const lines = await Promise.all(
    files.map(async (file) => {
      const area = /routes_(\w+)\.go$/.exec(file)[1];
      return `- **${area}** (\`${path.basename(file)}\`): ${routesIn(await read(file)).join(", ")}`;
    }),
  );
  const router = routesIn(await read(`${dir}/router.go`));
  if (router.length) lines.unshift(`- **router** (\`router.go\`): ${router.join(", ")}`);
  return lines;
}

/** Each plugin's routes, one line per plugin with any. */
async function pluginLines() {
  const lines = [];
  for (const id of await pluginIds()) {
    const files = await goFiles(`plugins/${id}/be-pipeline`);
    const routes = (await Promise.all(files.map(async (f) => routesIn(await read(f))))).flat();
    if (routes.length) lines.push(`- ${pluginLink(id)}: ${routes.join(", ")}`);
  }
  return lines;
}

export default {
  title: "API routes",
  summary:
    "Every route the Go backend answers, which the BFF relays under `/api`: the host's by area, from `internal/httpapi/routes_<area>.go`, and each plugin's, with \"(LLM)\" after the LLM features, which answer 403 while they're off.",
  async body() {
    return `## The host's routes\n\n${(await hostLines()).join("\n")}\n\n## Plugins' routes\n\nEach is mounted under its plugin's ID and answers 404 while the plugin is off.\n\n${(await pluginLines()).join("\n")}`;
  },
};
