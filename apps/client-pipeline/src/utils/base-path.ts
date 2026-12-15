/**
 * The sub-path the pipeline is served under without its last slash, such as "/photo-pipeline", or
 * "" at the root. Vite sets `import.meta.env.BASE_URL` from BASE_URL when it builds the client;
 * tests run without Vite, so there it's the root (docs/base-path.md).
 */
const PREFIX = (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "");

/** url with prefix in front when it's one of the pipeline's API addresses ("/api/…"), or else url as it came. */
export function prefixApiUrl(url: string, prefix: string): string {
  return /^\/api(?:[/?]|$)/.test(url) ? prefix + url : url;
}

/**
 * The address the browser asks for one of the pipeline's API routes at, such as `apiUrl("/api/photos/pending")`:
 * under the sub-path the pipeline is served at, so it reaches the BFF through a proxy that only
 * passes on that sub-path. Any other URL, such as a photo's R2 link, comes back as it was, and so
 * does one that already has the sub-path. Every fetch, image, download and upload to `/api` goes
 * through this; `queries/request.ts` does it for its helpers.
 */
export function apiUrl(url: string): string {
  return prefixApiUrl(url, PREFIX);
}

/** The pipeline's own address in this browser, sub-path included, such as "https://pi.example.net/photo-pipeline". */
export function pipelineAddress(): string {
  return `${window.location.origin}${PREFIX}`;
}
