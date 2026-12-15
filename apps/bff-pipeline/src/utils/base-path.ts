/**
 * The sub-path the pipeline is served under, from BASE_URL, written the way Vite's `base` and
 * `import.meta.env.BASE_URL` write it: "/" at the root (BASE_URL unset, empty or "/"), or else one
 * slash at each end, such as "/photo-pipeline/", however many slashes BASE_URL was written with.
 * The client's build (`vite.config.ts`) and the BFF both read BASE_URL through this, so they agree
 * (docs/base-path.md).
 */
export function normalizeBasePath(raw: string | undefined): string {
  const inner = (raw ?? "").trim().split("/").filter(Boolean).join("/");
  return inner ? `/${inner}/` : "/";
}

/** The prefix the BFF takes off request paths: the base path without its last slash, or "" at the root. */
export function basePrefix(basePath: string): string {
  return basePath.replace(/\/$/, "");
}

/**
 * Where a request's URL sits against the base path's prefix: `inside` it (the URL to route, with
 * the prefix taken off), the `bare` prefix with no slash after it (where to send it instead), or
 * `outside` it, such as a request straight to the BFF's port or a near miss like
 * "/photo-pipelinefoo", which is routed as it came.
 */
export type PrefixMatch =
  | { kind: "inside"; url: string }
  | { kind: "bare"; location: string }
  | { kind: "outside" };

/** Where url (a path with its query) sits against prefix; always `outside` when prefix is "". */
export function matchPrefix(url: string, prefix: string): PrefixMatch {
  if (!prefix) return { kind: "outside" };
  const queryAt = url.indexOf("?");
  const path = queryAt === -1 ? url : url.slice(0, queryAt);
  const query = queryAt === -1 ? "" : url.slice(queryAt);
  if (path === prefix) return { kind: "bare", location: `${prefix}/${query}` };
  if (path.startsWith(`${prefix}/`)) return { kind: "inside", url: url.slice(prefix.length) };
  return { kind: "outside" };
}

/** url with the prefix taken off when it's inside it, or else url as it came, for Fastify's `rewriteUrl`. */
export function stripPrefix(url: string, prefix: string): string {
  const match = matchPrefix(url, prefix);
  return match.kind === "inside" ? match.url : url;
}

/**
 * Whether url only looks like it's under the prefix, such as "/photo-pipelinefoo": its path starts
 * with the prefix's letters but isn't the prefix or under it. The BFF answers it with a 404 rather
 * than the app.
 */
export function isNearMiss(url: string, prefix: string): boolean {
  return prefix !== "" && url.startsWith(prefix) && matchPrefix(url, prefix).kind === "outside";
}
