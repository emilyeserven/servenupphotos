// The plugin pages reference: every page a plugin adds to the pipeline or the portfolio, the old
// addresses its pipeline pages keep working, and the site paths its portfolio pages claim.
import path from "node:path";
import { filesUnder } from "../plugins-gen.mjs";
import { exists, pluginIds, pluginLink, read } from "../reference-source.mjs";

/**
 * A route file's address, as TanStack Router's file routes name it: folders and `.` are path
 * parts, `index` and `route` are the folder's own page. Files and folders starting with `-` aren't
 * routes, so they come back undefined.
 */
function addressOf(file) {
  if (file.split("/").some((part) => part.startsWith("-"))) return undefined;
  const parts = file
    .replace(/\.tsx$/, "")
    .split(/[/.]/)
    .filter((part) => part !== "index" && part !== "route");
  return `/${parts.join("/")}`;
}

/** The addresses of a plugin part's pages, sorted, or none without src/routes/. */
async function pagesOf(part) {
  const dir = `${part}/src/routes`;
  if (!exists(dir)) return [];
  const files = (await filesUnder(dir, ".tsx")).filter((f) => !/\.(test|stories)\.tsx$/.test(f));
  const addresses = files.map((f) => addressOf(path.relative(dir, f))).filter(Boolean);
  return [...new Set(addresses)].toSorted();
}

/** A field of a plugin part's package.json, or `fallback` when the part or field is missing. */
async function packageField(part, field, fallback) {
  const file = `${part}/package.json`;
  if (!exists(file)) return fallback;
  return JSON.parse(await read(file))[field] ?? fallback;
}

/** One plugin's entry for a host, or "" when the part adds nothing there. */
async function entry(id, host) {
  const part = `plugins/${id}/${host}`;
  const pages = await pagesOf(part);
  const moved = Object.entries(await packageField(part, "movedPages", {}));
  const claimed = await packageField(part, "claimedPaths", []);
  const extras = [
    ...moved.map(([from, to]) => `\n  - moved: \`${from}\` → \`${to}\``),
    ...claimed.map((claim) => `\n  - claims \`${claim}\``),
  ];
  if (pages.length + extras.length === 0) return "";
  const listedPages = pages.map((p) => `\`${p}\``).join(", ") || "no pages";
  return `- ${pluginLink(id)}: ${listedPages}${extras.join("")}`;
}

/** Every plugin's entries for a host. */
async function hostSection(title, host) {
  const entries = await Promise.all((await pluginIds()).map((id) => entry(id, host)));
  return `## ${title}\n\n${entries.filter(Boolean).join("\n")}`;
}

export default {
  title: "Plugin pages",
  summary:
    "Every page a plugin adds to the pipeline or the portfolio, by address, with the old addresses its `movedPages` keep working and the site paths its `claimedPaths` take, read from each part's `src/routes/` and `package.json`.",
  async body() {
    return [
      await hostSection("Pipeline pages", "client-pipeline"),
      await hostSection("Portfolio pages", "portfolio"),
    ].join("\n\n");
  },
};
