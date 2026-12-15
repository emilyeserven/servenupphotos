/**
 * `servenup/package-imports`: every workspace package (each app, `shared/`, the photo data and each
 * plugin part) imports another package by its name and its own files by its `#folder/…` imports
 * (.claude/rules/package-imports.md). It flags:
 *
 * - every relative import (`./queue`, `../utils/x`): one that leaves the file's package names it by
 *   its package name, and one inside it uses the package's `#folder/…` import, even for a file in
 *   the same folder. The one exception is a Vite asset import with a query in the same folder
 *   (`./prompt.md?raw`), since fallow can't follow a `#…` import with a query;
 * - the old path aliases `@/`, `@shared/` and `@data/`;
 * - a package importing itself by name instead of with `#…`;
 * - an import of a package its layer may not use: shared code and the photo data import no host or
 *   plugin, a host names a plugin only in its generated plugin list and another host only in its
 *   Vite config, and a plugin part imports only
 *   the host it plugs into, `shared/`, the photo data and its own plugin's `shared` part, never
 *   another plugin or another part of its own (a client part can't import a be part).
 *
 * Imports of npm packages and files outside the workspace packages (scripts/) are left alone.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileOf } from "../helpers.mjs";

/** How loudly oxlint reports this rule. */
export const severity = "error";

/** The repository root, two folders up from this file's folder. */
const ROOT = path.resolve(import.meta.dirname, "../../..");

/** The generated plugin lists, the only host files that may name a plugin. */
const PLUGIN_LIST = /[\\/]plugins\.gen\.tsx?$/;

/** The old path aliases, which the packages' own names and `#…` imports replace. */
const OLD_ALIAS = /^@(shared|data)?\//;

/** The folders under `parent`, from the root. */
function foldersIn(parent) {
  const dir = path.join(ROOT, parent);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => path.join(parent, e.name));
}

/** The folders under `parent` that have a package.json, from the root. */
function packageDirs(parent) {
  return foldersIn(parent).filter((dir) => existsSync(path.join(ROOT, dir, "package.json")));
}

/** What a package is: its layer, and for a plugin part its plugin and part. */
function kindOf(dir) {
  const [top, plugin, part] = dir.split(path.sep);
  if (dir === path.join("apps", "portfolio", "src", "data")) return { layer: "photo-data" };
  if (top === "apps") return { layer: "host", host: plugin };
  if (top === "plugins") return { layer: "plugin", plugin, part };
  return { layer: "shared" };
}

/** Every workspace package, longest folder first so a nested package wins over its parent. */
const PACKAGES = [
  ...packageDirs("apps"),
  ...foldersIn("plugins").flatMap((dir) => packageDirs(dir)),
  "shared",
  path.join("apps", "portfolio", "src", "data"),
]
  .map((dir) => ({
    dir: path.join(ROOT, dir),
    name: JSON.parse(readFileSync(path.join(ROOT, dir, "package.json"), "utf8")).name,
    ...kindOf(dir),
  }))
  .toSorted((a, b) => b.dir.length - a.dir.length);

/** The workspace package a file is in, if any. */
function packageOf(file) {
  return PACKAGES.find((pkg) => file === pkg.dir || file.startsWith(pkg.dir + path.sep));
}

/** The workspace package an import names, such as `@servenup/shared/utils/words`. */
function namedPackage(specifier) {
  return PACKAGES.find((pkg) => specifier === pkg.name || specifier.startsWith(`${pkg.name}/`));
}

/** Whether a plugin part may import this package: its host, shared code, photo data, its own `shared`. */
function pluginMayImport(from, to) {
  if (to.layer === "host") return to.host === from.part;
  if (to.layer === "plugin") return to.plugin === from.plugin && to.part === "shared";
  return true;
}

/**
 * A host's Vite config, which builds the host rather than running in it, and so may read another
 * host's build rules, such as the BFF's BASE_URL rule (docs/base-path.md).
 */
const VITE_CONFIG = /[\\/]apps[\\/][^\\/]+[\\/]vite\.config\.ts$/;

/**
 * Whether a host may import this package: shared code and photo data, a plugin only from its plugin
 * list, and another host only from its Vite config.
 */
function hostMayImport(to, file) {
  if (to.layer === "plugin") return PLUGIN_LIST.test(file);
  return to.layer !== "host" || VITE_CONFIG.test(file);
}

/** Whether a package of each layer may import the package `to`, from this file. */
const MAY_IMPORT = {
  plugin: (from, to) => pluginMayImport(from, to),
  host: (from, to, file) => hostMayImport(to, file),
  shared: (from, to) => to.layer === "photo-data",
  "photo-data": () => false,
};

/** Whether this is a Vite asset import with a query from the file's own folder, such as `./prompt.md?raw`. */
function isLocalAsset(specifier, target, file) {
  return specifier.includes("?") && path.dirname(target) === path.dirname(file);
}

/** The message for a relative import: out of the package, or inside it where `#…` belongs. */
function relativeProblem(specifier, file, own) {
  const target = path.resolve(path.dirname(file), specifier.split("?")[0]);
  const to = packageOf(target);
  if (to !== own) return outside(to);
  return isLocalAsset(specifier, target, file) ? undefined : { messageId: "relative" };
}

/** The message for a relative import that leaves its package for `to` (or for no package). */
function outside(to) {
  return { messageId: "outside", data: { name: to ? to.name : "a package name" } };
}

/** The message for a package-name import, or undefined when it's allowed. */
function namedProblem(specifier, file, own) {
  const to = namedPackage(specifier);
  if (!to) return undefined;
  if (to === own) return { messageId: "self" };
  if (!MAY_IMPORT[own.layer](own, to, file)) return { messageId: "layer", data: { name: to.name } };
  return undefined;
}

/** What's wrong with this import from this file, or undefined. */
function problemOf(specifier, file, own) {
  if (OLD_ALIAS.test(specifier)) return { messageId: "alias" };
  if (/^\.\.?\//.test(specifier)) return relativeProblem(specifier, file, own);
  if (specifier.startsWith("@servenup/")) return namedProblem(specifier, file, own);
  return undefined;
}

/** How to read the source text from each kind of node that can hold one. */
const SOURCES = {
  Literal: (node) => node.value,
  TSLiteralType: (node) => sourceText(node.literal),
};

/** The text of an import's source when it's a plain string, such as `import("#utils/x")`'s. */
function sourceText(node) {
  const value = node && SOURCES[node.type]?.(node);
  return typeof value === "string" ? value : undefined;
}

/** Whether a call is `import.meta.glob(…)`, whose first argument is a path pattern. */
function isGlob(node) {
  const callee = node.callee;
  return (
    callee.type === "MemberExpression" &&
    callee.property.name === "glob" &&
    callee.object.type === "MetaProperty"
  );
}

export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Import other packages by name and the package's own folders with #…, within the layers' rules.",
    },
    messages: {
      outside:
        "Import {{name}} by its package name, not with a relative path out of this package (.claude/rules/package-imports.md).",
      relative:
        "Import this package's own files with its #folder/… imports, such as #components/…, even from the same folder (.claude/rules/package-imports.md).",
      alias:
        "Use this package's #folder/… imports or the workspace package's name (@servenup/shared/…, @servenup/photo-data/…) instead of the old alias (.claude/rules/package-imports.md).",
      self: "Import this package's own files with its #folder/… imports, not its own name (.claude/rules/package-imports.md).",
      layer:
        "This package may not import {{name}}: a plugin part imports only its host, shared code, the photo data and its own plugin's shared part, and a host names a plugin only in its plugins.gen file (.claude/skills/plugin-architecture/SKILL.md).",
    },
  },
  create(context) {
    const file = path.resolve(fileOf(context));
    const own = packageOf(file);
    if (!own) return {};
    const check = (node) => {
      const specifier = sourceText(node);
      const problem = specifier && problemOf(specifier, file, own);
      if (problem) context.report({ node, ...problem });
    };
    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
      TSImportType: (node) => check(node.source ?? node.argument),
      CallExpression: (node) => isGlob(node) && check(node.arguments[0]),
    };
  },
};
