// Checks that the hosts' src/ folders, shared/ and plugins/ follow the plugin monorepo's folder layout
// (.claude/skills/plugin-architecture/SKILL.md): each plugin's parts have the five allowed names,
// a TypeScript part has a package.json named @servenup/<plugin>-<part> and only the allowed src/
// folders, a Go part has a go.mod listed in go.work and no src/, and shared/ has only its allowed
// folders. Each plugin also has a docs/ folder whose README.md is its main doc, so a plugin documents
// itself where it lives rather than in a shared list. A plugin's own Claude Code skills sit in its
// .claude/skills/<name>/SKILL.md, named for their folder and not for a root skill, and its .claude/
// holds nothing else (docs/plugin-architecture.md#a-plugins-skills). Import rules are fallow's job (.fallowrc.json). Exits 1 and lists each problem.
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** The folders a client-side package's code may sit in, besides routes. */
const CLIENT = ["utils", "constants", "components", "queries", "hooks", "stores"];

/** The src/ folders each TypeScript part of a plugin may have. */
const PARTS = {
  shared: CLIENT,
  portfolio: [...CLIENT, "routes"],
  "client-pipeline": [...CLIENT, "routes"],
  "bff-pipeline": ["utils", "constants", "components", "routes"],
};

/**
 * The src/ folders each TypeScript host may have.
 */
const HOSTS = {
  "client-pipeline": [...CLIENT, "routes"],
  // The committed photo data stays in the portfolio (docs/plugin-architecture.md).
  portfolio: [...CLIENT, "routes", "data"],
  "bff-pipeline": ["utils", "constants", "components", "routes"],
};

/** A plugin's Go part, a Go module rather than a package.json. */
const GO_PART = "be-pipeline";

/** A plugin's own docs folder, beside its parts (docs/plugin-architecture.md#a-plugins-docs). */
const DOCS = "docs";

/** A plugin's own Claude Code folder, which may hold only its skills. */
const CLAUDE = ".claude";

/** The skills at the repository root, which a plugin's skill may not share a name with. */
const ROOT_SKILLS = ".claude/skills";

/** A plugin folder's name: kebab-case words. */
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The folder names directly inside a folder, or none when it doesn't exist. */
async function folders(dir) {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && !e.name.startsWith(".") && e.name !== "node_modules")
    .map((e) => e.name);
}

/** Problems with src/ folders outside the allowed list, given the folder's path from the root. */
async function srcProblems(rel, allowed) {
  const extra = (await folders(path.join(root, rel, "src"))).filter((n) => !allowed.includes(n));
  return extra.map(
    (name) => `${rel}/src/${name} isn't an allowed folder (allowed: ${allowed.join(", ")})`,
  );
}

/** Problems with one TypeScript part of a plugin. */
async function tsPartProblems(plugin, part) {
  const rel = `plugins/${plugin}/${part}`;
  const pkgPath = path.join(root, rel, "package.json");
  if (!existsSync(pkgPath)) return [`${rel} has no package.json`];
  const { name } = JSON.parse(await readFile(pkgPath, "utf8"));
  const want = `@servenup/${plugin}-${part}`;
  const found = name === want ? [] : [`${rel}/package.json is named "${name}", not "${want}"`];
  return [...found, ...(await srcProblems(rel, PARTS[part]))];
}

/** Problems with a plugin's Go part, given the modules go.work uses. */
function goPartProblems(plugin, used) {
  const rel = `plugins/${plugin}/${GO_PART}`;
  const found = [];
  if (!existsSync(path.join(root, rel, "go.mod"))) found.push(`${rel} has no go.mod`);
  if (existsSync(path.join(root, rel, "src")))
    found.push(`${rel}/src: Go code doesn't use src/; put packages in the module's root`);
  if (!used.has(`./${rel}`)) found.push(`${rel} isn't listed in go.work (use ./${rel})`);
  return found;
}

/** The `name:` a SKILL.md's front matter gives, or undefined when it has none. */
async function skillName(file) {
  const text = await readFile(file, "utf8");
  return text.match(/^---\n[\s\S]*?^name:\s*(\S+)\s*$/m)?.[1];
}

/** Problems with one skill in a plugin's .claude/skills/, given the root skills' names. */
async function skillProblems(plugin, skill, rootSkills) {
  const rel = `plugins/${plugin}/${CLAUDE}/skills/${skill}`;
  const file = path.join(root, rel, "SKILL.md");
  if (!existsSync(file)) return [`${rel} has no SKILL.md`];
  const found = [];
  const name = await skillName(file);
  if (name !== skill) found.push(`${rel}/SKILL.md is named "${name}", not "${skill}"`);
  if (rootSkills.includes(skill))
    found.push(`${rel} has the same name as ${ROOT_SKILLS}/${skill}; give it its own`);
  return found;
}

/** Problems with a plugin's .claude/ folder: only skills/ may be in it. */
async function claudeProblems(plugin, rootSkills) {
  const rel = `plugins/${plugin}/${CLAUDE}`;
  const dir = path.join(root, rel);
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir);
  const extra = entries
    .filter((name) => name !== "skills")
    .map((name) => `${rel}/${name}: a plugin's ${CLAUDE}/ holds only skills/`);
  const skills = await folders(path.join(dir, "skills"));
  const found = await Promise.all(skills.map((s) => skillProblems(plugin, s, rootSkills)));
  return [...extra, ...found.flat()];
}

/** Problems with one plugin folder. */
async function pluginProblems(plugin, used, rootSkills) {
  if (!KEBAB.test(plugin)) return [`plugins/${plugin} isn't a kebab-case name`];
  const entries = await folders(path.join(root, "plugins", plugin));
  const parts = entries.filter((name) => name !== DOCS);
  if (parts.length === 0) return [`plugins/${plugin} has no parts`];
  const readme = `plugins/${plugin}/${DOCS}/README.md`;
  const docs = existsSync(path.join(root, readme))
    ? []
    : [`${readme} is missing: a plugin's main doc`];
  const found = await Promise.all(
    parts.map(async (part) => {
      if (part === GO_PART) return goPartProblems(plugin, used);
      if (part in PARTS) return tsPartProblems(plugin, part);
      return [
        `plugins/${plugin}/${part} isn't a plugin part (allowed: ${[...Object.keys(PARTS), GO_PART].join(", ")})`,
      ];
    }),
  );
  return [...docs, ...found.flat(), ...(await claudeProblems(plugin, rootSkills))];
}

/** The module paths go.work uses, such as ./apps/be-pipeline. */
async function goWorkModules() {
  const text = await readFile(path.join(root, "go.work"), "utf8");
  const block = text.match(/use\s*\(([^)]*)\)/)?.[1] ?? "";
  const single = [...text.matchAll(/^use\s+(\S+)\s*$/gm)].map((m) => m[1]);
  const listed = block.split("\n").map((line) => line.replace(/\/\/.*/, "").trim());
  return new Set([...single, ...listed].filter(Boolean));
}

const used = await goWorkModules();
const plugins = await folders(path.join(root, "plugins"));
const rootSkills = await folders(path.join(root, ROOT_SKILLS));
const sharedExtra = (await folders(path.join(root, "shared"))).filter((n) => !CLIENT.includes(n));
const hostProblems = await Promise.all(
  Object.entries(HOSTS).map(([host, allowed]) => srcProblems(`apps/${host}`, allowed)),
);
const found = [
  ...hostProblems.flat(),
  ...sharedExtra.map(
    (name) => `shared/${name} isn't an allowed folder (allowed: ${CLIENT.join(", ")})`,
  ),
  ...(await Promise.all(plugins.map((p) => pluginProblems(p, used, rootSkills)))).flat(),
];

if (found.length > 0) {
  for (const line of found) console.error(line);
  console.error("See .claude/skills/plugin-architecture/SKILL.md for the layout.");
  process.exit(1);
}
console.log(`shared/ and plugins/ follow the plugin layout (${plugins.length} plugins).`);
