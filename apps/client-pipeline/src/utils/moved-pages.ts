/**
 * An old address of a plugin's page and where the page is now, from the `movedPages` of the
 * plugin's client-pipeline `package.json`, such as `["/gear-pictures", "/gear-photos"]`. A `$name`
 * part of the old address matches any one part of the path, a `$` last matches the rest of it, and a
 * `?key=$name` after it matches only when the search has that key; the new address puts the same
 * `$name` (or `$`) where it names it.
 */
export type MovedPage = readonly [from: string, to: string];

/** Where an old address opens now: the path and the search to open it with. */
export interface MovedPageTarget {
  /** The page's path now, with every `$name` filled in. */
  to: string;
  /** The old address's search, less any key the old address named, with the new address's own over it. */
  search: Record<string, unknown>;
}

/** The name a trailing `$` keeps the rest of the path under. */
const SPLAT = "_splat";

/** The parts of a path, without empty ones, so `/tag-data/` and `/tag-data` match the same. */
function parts(pathname: string): string[] {
  return pathname.split("/").filter(Boolean);
}

/** The `$name` values the old address's path takes from pathname, or undefined when it doesn't match. */
function matchPath(pattern: string, pathname: string): Record<string, string> | undefined {
  const want = parts(pattern);
  const have = parts(pathname).map((part) => decodeURIComponent(part));
  const splat = want.at(-1) === "$";
  if (splat ? have.length < want.length : have.length !== want.length) return undefined;
  const values: Record<string, string> = {};
  if (splat) values[SPLAT] = have.slice(want.length - 1).join("/");
  for (const [i, part] of want.entries()) {
    const value = have[i] ?? "";
    if (part === "$") break;
    if (part.startsWith("$")) values[part.slice(1)] = value;
    else if (part !== value) return undefined;
  }
  return values;
}

/**
 * The `$name` values the old address's query takes from search and the keys it used, or undefined
 * when search lacks one of them.
 */
function matchQuery(
  query: string,
  search: Record<string, unknown>,
): { values: Record<string, string>; used: string[] } | undefined {
  const values: Record<string, string> = {};
  const used: string[] = [];
  for (const [key, name] of new URLSearchParams(query)) {
    const value = search[key];
    if (typeof value !== "string" && typeof value !== "number") return undefined;
    if (String(value) === "") return undefined;
    values[name.replace(/^\$/, "")] = String(value);
    used.push(key);
  }
  return { values, used };
}

/** The new address with each `$name` filled in, split into its path and its own search. */
function fill(to: string, values: Record<string, string>): MovedPageTarget {
  const [path = "", query = ""] = to.split("?");
  const filled = path.replace(/\$(\w*)/g, (_, name: string) =>
    name
      ? encodeURIComponent(values[name] ?? "")
      : (values[SPLAT] ?? "").split("/").map(encodeURIComponent).join("/"),
  );
  return { to: filled, search: Object.fromEntries(new URLSearchParams(query)) };
}

/**
 * Where the page at pathname with search is now, from the first of moved whose old address
 * matches it, or undefined for an address that didn't move. `__root.tsx` sends an old address
 * there, so a plugin keeps its own old addresses and they go when its folder does.
 */
export function movedPageTarget(
  pathname: string,
  search: Record<string, unknown>,
  moved: readonly MovedPage[],
): MovedPageTarget | undefined {
  for (const [from, to] of moved) {
    const [path = "", query = ""] = from.split("?");
    const pathValues = matchPath(path, pathname);
    if (!pathValues) continue;
    const queryMatch = matchQuery(query, search);
    if (!queryMatch) continue;
    const target = fill(to, { ...pathValues, ...queryMatch.values });
    const kept = Object.fromEntries(
      Object.entries(search).filter(([key]) => !queryMatch.used.includes(key)),
    );
    return { to: target.to, search: { ...kept, ...target.search } };
  }
  return undefined;
}
