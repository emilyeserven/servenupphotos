import { readFileSync } from "node:fs";

/** The endings Vite and tsc try on an import without one, in their order; Node tries none. */
const ENDINGS = [".ts", ".tsx", "/index.ts"];

/**
 * Whether the import is one of the repository's own: a relative path, a package's own `#folder/…`
 * import or another workspace package's `@servenup/…` file (.claude/rules/package-imports.md).
 */
function isOwnImport(specifier) {
  return /^(\.\.?\/|#|@servenup\/)/.test(specifier);
}

/**
 * Resolves the repository's own imports with `.ts`, `.tsx` or `/index.ts` added when they have no
 * ending, as Vite and tsc do; everything else resolves as Node does.
 */
export async function resolve(specifier, context, nextResolve) {
  if (!isOwnImport(specifier) || /\.([cm]?[jt]sx?|json)$/.test(specifier))
    return nextResolve(specifier, context);
  for (const ending of ENDINGS) {
    try {
      return await nextResolve(specifier + ending, context);
    } catch (error) {
      if (error?.code !== "ERR_MODULE_NOT_FOUND" && error?.code !== "ERR_UNSUPPORTED_DIR_IMPORT")
        throw error;
    }
  }
  return nextResolve(specifier, context);
}

/** Whether the file is one of the apps' own, not a dependency's. */
function isOwnFile(url) {
  return url.startsWith("file:") && !url.includes("/node_modules/");
}

/** Stands in for Vite's `import.meta.glob`, which finds no files here, so data modules use the committed JSON. */
function withoutGlob(source) {
  return String(source).replaceAll("import.meta.glob", "(() => ({}))");
}

/**
 * Loads a JSON file as a module's default export (Node wants an import attribute that the apps'
 * imports don't have), and takes out `import.meta.glob` from the apps' own files.
 */
export async function load(url, context, nextLoad) {
  const own = isOwnFile(url);
  if (own && url.endsWith(".json")) {
    const source = `export default ${readFileSync(new URL(url), "utf8")};`;
    return { format: "module", source, shortCircuit: true };
  }
  const loaded = await nextLoad(url, context);
  return own ? { ...loaded, source: withoutGlob(loaded.source) } : loaded;
}
