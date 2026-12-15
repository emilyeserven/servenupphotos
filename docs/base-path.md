# Serving the pipeline under a sub-path

`BASE_URL` serves the photo pipeline under a sub-path of a shared host, such as `https://pi.example.net/photo-pipeline/` behind a reverse proxy that passes `/photo-pipeline/*` to the BFF unchanged; it lives in `apps/bff-pipeline/src/utils/base-path.ts`, `apps/bff-pipeline/src/app.ts`, the client's `vite.config.ts` and `src/utils/base-path.ts`.

## The setting

`BASE_URL` is one value, such as `/photo-pipeline`. Unset, empty or `/`, the pipeline is served at the root exactly as before. `normalizeBasePath` (`apps/bff-pipeline/src/utils/base-path.ts`) is the one place its slashes are tidied: `photo-pipeline`, `/photo-pipeline` and `/photo-pipeline/` all become `/photo-pipeline/`. The client's `vite.config.ts` imports it as `@servenup/bff-pipeline/base-path`, the only import from one host into another, which the lint rule and fallow allow from a host's Vite config alone.

It's needed twice, so `docker-compose.yml` passes the same `${BASE_URL:-/}` to both:

- as a **build arg**, because Vite writes the base path into the built `index.html`, the asset links in the CSS and `import.meta.env.BASE_URL` ([Vite `base`](https://vite.dev/config/shared-options.html#base)). `apps/bff-pipeline/Dockerfile` hands it to the client's build, after the package install so changing it doesn't reinstall;
- as a **runtime env var** for the BFF, which takes the prefix off each request.

Changing it needs a rebuild, not only a restart, since the client's files carry it.

> **Frontend analogy:** the build arg is like a `VITE_` env var: it's baked into the bundle when you build, so the built files only work under the path they were built for. The runtime env var is like a server-side setting the Node app reads on start.

## The BFF

`buildApp` (`apps/bff-pipeline/src/app.ts`) gives Fastify a `rewriteUrl` ([Fastify docs](https://fastify.dev/docs/latest/Reference/Server/#rewriteurl)) that runs before routing:

- A path under the prefix (`/photo-pipeline/…`) is routed without it, so the `/api` relay, health, the built client with its cache headers and gzip, and the page fallback answer exactly as they do at the root. The relay still sends the backend its own paths (`/photos/pending`), so the timeouts from the backend's `GET /timeouts` still match (`docs/bff-timeouts.md`).
- The bare prefix (`/photo-pipeline`) is redirected to `/photo-pipeline/`, with a path as its `Location` rather than a whole URL, because the BFF sees `http` and the proxy's inner address while the browser is on `https`.
- A near miss, such as `/photo-pipelinefoo`, isn't stripped and gets a 404 rather than the page.
- A path without the prefix is routed as it came, so `http://<host>:<PIPELINE_PORT>/` and `/api/…` straight to the BFF's port keep working.

`request.url` is the stripped path in every route; `request.originalUrl` keeps what the browser asked for. The page fallback never answers `/api`, with or without the prefix: an unknown API route reaches the backend and gets its 404.

> **Frontend analogy:** `rewriteUrl` works like TanStack Router's `basepath`: the app's routes are written as if it lived at `/`, and one layer in front adds or removes the prefix.

## The client

- The router's `basepath` is `import.meta.env.BASE_URL` (`src/main.tsx`; [TanStack Router `basepath`](https://tanstack.com/router/latest/docs/framework/react/api/router/RouterOptionsType#basepath-property)), so links and the address bar keep the prefix while every route and `navigate` call leaves it out.
- Every `/api/…` address goes through `apiUrl` (`src/utils/base-path.ts`), which puts the prefix in front of it and leaves any other URL, such as an R2 link, alone. `queries/request.ts` calls it for all its helpers, so a query or mutation passes `/api/…` as before; the photo upload (`queries/upload.ts`), the offline copy's thumbnails (`utils/offline-thumbnails.ts`) and the original JPEG download (`utils/original-download.ts`) call it themselves, since they don't go through those helpers.
- The Chrome extension made in Settings opens the pipeline at `pipelineAddress()`: the page's origin and the prefix.
- In development, Vite serves the pipeline under the base path too, and proxies `<base>api` to the BFF without the prefix.

Nothing in the Go backend changes: its answers carry R2 and GitHub links, never one of the pipeline's own paths.

## Deploying under a sub-path

In Coolify, set `BASE_URL` to `/photo-pipeline` under the resource's **Environment Variables**, then redeploy. Coolify fills the Compose file's `${BASE_URL:-/}` in both the build arg and the BFF's environment from that one variable ([Coolify Docker Compose](https://github.com/coollabsio/coolify-docs/blob/main/content/docs/applications/builds/docker-compose.mdx)). The proxy must pass `/photo-pipeline/*` and `/photo-pipeline` to the BFF's port 8080 with the path unchanged.
