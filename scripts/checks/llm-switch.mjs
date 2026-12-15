// Checks that every LLM feature follows Settings → LLM features (docs/llm-features.md), so turning
// them off hides them on the pages and refuses them in the backend, in the host and in every plugin:
//
// - Go: a route whose handler reads an LLM's answer or picks photos for a prompt, directly or through
//   the functions it calls in its own package, is added with `requireLLM` (the host) or
//   `r.HandleLLM` (a plugin), not a plain `HandleFunc`.
// - Pages: a pipeline page that mentions an LLM (a route file, or a `*Page.tsx` / `*-page.tsx`
//   component) imports the LLM gate (`components/llm-gate`, `hooks/use-llm-enabled`) or draws one of
//   the pieces that follow the switch on their own (`PasteAnswer`, `CopyPromptButton`,
//   `PromptCopyButton`).
// - Copying: a component that copies text an LLM is meant to read, with the copy helpers
//   (`components/copy-text`) rather than those pieces, imports the gate too.
//
// The Go part follows calls by name within one package, which is enough for the handler factories
// and server methods the backend uses. Exits 1 and lists each problem.
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** What makes a Go function an LLM feature: reading an LLM's answer or picking photos for a prompt. */
const GO_SEEDS = [
  // The host's github package.
  /\bparseLLMAnswer\(/,
  /\bansweredPhotos\(/,
  /\bpick(First|Related)\(/,
  // The plugin API.
  /\bplugin\.(ParseLLMAnswer|AnsweredFiles|AnswerNames)\(/,
  /\bgroups\.Pick\(/,
];

/** The Go packages whose routes are checked, and the package the host's routes call into. */
const HOST_GITHUB = "apps/be-pipeline/internal/github";
const HOST_ROUTES = "apps/be-pipeline/internal/httpapi";

/** The non-test Go files of a folder, as text. */
async function goFiles(folder) {
  const dir = path.join(root, folder);
  if (!existsSync(dir)) return [];
  const names = (await readdir(dir)).filter((n) => n.endsWith(".go") && !n.endsWith("_test.go"));
  return Promise.all(
    names.map(async (name) => ({
      file: `${folder}/${name}`,
      text: await readFile(path.join(dir, name), "utf8"),
    })),
  );
}

/** Every top-level function and method of the files, by name, with its body's text. */
function functions(files) {
  const out = [];
  for (const { text } of files) {
    const starts = [...text.matchAll(/^func (?:\([^)]*\) )?(\w+)/gm)];
    starts.forEach((m, i) => {
      const end = i + 1 < starts.length ? starts[i + 1].index : text.length;
      // Comments and strings name functions they don't call, so they're left out.
      const body = text
        .slice(m.index + m[0].length, end)
        .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
        .replace(/\/\/.*$/gm, "");
      out.push({ name: m[1], body });
    });
  }
  return out;
}

/** How many times each function name is defined in the package. */
function definedCounts(fns) {
  const defined = new Map();
  for (const f of fns) defined.set(f.name, (defined.get(f.name) ?? 0) + 1);
  return defined;
}

/** Whether the function's body calls one of the tainted names. */
function callsAny(body, tainted) {
  return [...tainted].some((name) => new RegExp(`\\b${name}\\b`).test(body));
}

/** The functions not yet tainted that call one that is, among the names defined once. */
function newlyTainted(fns, tainted, defined) {
  return fns.filter(
    (f) => defined.get(f.name) === 1 && !tainted.has(f.name) && callsAny(f.body, tainted),
  );
}

/**
 * The names of the functions that are LLM features: they match a seed, or call one that does. Only
 * a name defined once in the package is followed, since a method name such as `add` that several
 * types have can't say which one a call reaches.
 */
function llmFunctions(fns, seeds) {
  const defined = definedCounts(fns);
  const seeded = fns.filter((f) => defined.get(f.name) === 1 && seeds.some((s) => s.test(f.body)));
  const tainted = new Set(seeded.map((f) => f.name));
  for (let added = [...seeded]; added.length > 0;) {
    added = newlyTainted(fns, tainted, defined);
    for (const f of added) tainted.add(f.name);
  }
  return tainted;
}

/** The route a line of Go adds, as its pattern and handler expression, or null. */
function routeOn(line) {
  const route = line.match(/\.HandleFunc\("([A-Z]+ [^"]+)",\s*(.*)$/);
  return route && { pattern: route[1], handler: route[2] };
}

/** Whether a route's handler expression is an LLM feature added without the switch. */
function unguarded(handler, tainted) {
  if (/\brequireLLM\(/.test(handler)) return false;
  return (handler.match(/\b[A-Za-z_]\w*\b/g) ?? []).some((name) => tainted.has(name));
}

/** The problem with one route of a file. */
function routeProblem(file, line, pattern) {
  const fix = file.startsWith("plugins/") ? "r.HandleLLM" : "requireLLM(d.store, …)";
  return `${file}:${line}: ${pattern} reads an LLM's answer or picks photos for a prompt; add it with ${fix}`;
}

/** The problems with one package's routes: each LLM feature added without the switch. */
function routeProblems(files, tainted) {
  return files.flatMap(({ file, text }) =>
    text.split("\n").flatMap((line, i) => {
      const route = routeOn(line);
      return route && unguarded(route.handler, tainted)
        ? [routeProblem(file, i + 1, route.pattern)]
        : [];
    }),
  );
}

/** The problems with the Go routes, the host's and every plugin's. */
async function goProblems() {
  const github = llmFunctions(functions(await goFiles(HOST_GITHUB)), GO_SEEDS);
  const exported = [...github].filter((name) => /^[A-Z]/.test(name));
  const hostSeeds = [...GO_SEEDS, new RegExp(`\\.(${exported.join("|")})\\(`)];
  const host = await goFiles(HOST_ROUTES);
  const found = routeProblems(host, llmFunctions(functions(host), hostSeeds));
  const plugins = await readdir(path.join(root, "plugins"));
  for (const id of plugins) {
    const files = await goFiles(`plugins/${id}/be-pipeline`);
    found.push(...routeProblems(files, llmFunctions(functions(files), GO_SEEDS)));
  }
  return found;
}

/** The pipeline's source folders: the host's and each plugin's `client-pipeline/src`. */
async function clientFolders() {
  const plugins = await readdir(path.join(root, "plugins"));
  return [
    "apps/client-pipeline/src",
    ...plugins
      .map((id) => `plugins/${id}/client-pipeline/src`)
      .filter((f) => existsSync(path.join(root, f))),
  ];
}

/** Every component file (`.tsx`, no stories) under a folder, from the root. */
async function tsxIn(folder) {
  const entries = await readdir(path.join(root, folder), { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(".tsx") && !e.name.endsWith(".stories.tsx"))
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)));
}

/** Whether a file is a page: a route file, or a component named as one. */
function isPage(file) {
  const parts = file.split("/");
  const inRoutes = parts.includes("routes") && !parts.some((p) => p.startsWith("-"));
  return inRoutes || /(Page|-page)\.tsx$/.test(file);
}

/** Whether a component follows the LLM switch: it reads it, or draws a piece that does. */
const FOLLOWS_SWITCH =
  /llm-gate"|use-llm-enabled"|<PasteAnswer\b|<CopyPromptButton\b|<PromptCopyButton\b/;

/** The files whose text the client check doesn't read: the copy helpers and the gate themselves. */
const SKIPPED = /components\/(copy-text|llm-gate)\.tsx$/;

/** Whether a component copies text an LLM is meant to read with the copy helpers directly. */
function copiesPrompt(text) {
  return (
    /\b(CopyTextButton|useCopyText|copyText)\b/.test(text) && /\bLLM\b|"The prompt"/.test(text)
  );
}

/** Whether a component follows the switch, or is one the check doesn't read. */
function followsSwitch(file, text) {
  return SKIPPED.test(file) || FOLLOWS_SWITCH.test(text);
}

/** What's wrong with a component that doesn't follow the switch, or nothing. */
function whatsWrong(file, text) {
  if (isPage(file) && /\bLLM\b/.test(text))
    return "a page about an LLM feature; wrap it in <LlmPage> or <LlmOnly>";
  if (copiesPrompt(text))
    return "copies a prompt; use CopyPromptButton or PromptCopyButton, or <LlmOnly>";
  return undefined;
}

/** The problem with one component, or nothing when it follows the switch. */
function clientProblem(file, text) {
  const wrong = followsSwitch(file, text) ? undefined : whatsWrong(file, text);
  return wrong ? [`${file}: ${wrong}`] : [];
}

/** The problems with the pages and copy buttons. */
async function clientProblems() {
  const files = (await Promise.all((await clientFolders()).map(tsxIn))).flat();
  const found = await Promise.all(
    files.map(async (file) => clientProblem(file, await readFile(path.join(root, file), "utf8"))),
  );
  return found.flat();
}

const found = [...(await goProblems()), ...(await clientProblems())];
if (found.length > 0) {
  for (const line of found) console.error(line);
  console.error(
    "Every LLM feature follows Settings → LLM features: see docs/llm-features.md for how to add one.",
  );
  process.exit(1);
}
console.log("Every LLM route, page and prompt follows the LLM features switch.");
