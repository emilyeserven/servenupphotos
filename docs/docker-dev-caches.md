# Docker dev caches

`pnpm dev` and `pnpm dev:docker` start the pipeline in Docker (`docker-compose.dev.yml`), and keep Go's caches and the image layers warm between runs so a restart doesn't rebuild everything.

- **Go build cache:** the `be-pipeline` container compiles the backend with `go run` when it starts. Its build cache (`/root/.cache/go-build`) and module cache (`/go/pkg/mod`) are the named volumes `go-build-cache` and `go-mod-cache`, so after the first run a restart or an image rebuild recompiles only the packages that changed, instead of every dependency (the AWS SDK, the WEBP and AVIF encoders). A cold compile takes about 30 seconds on four cores, a warm one under a second.
- **Go modules in the image:** the dev stage of `apps/be-pipeline/Dockerfile` downloads the modules into a BuildKit cache mount, so an edit under `plugins/` (which the image copies before the download) doesn't download them all again.
- **Node images:** `Dockerfile.dev` copies the repository before `pnpm install`, so any file in the build context that changes reruns the install. `.dockerignore` keeps out what changes without being code: the `*.local.json` files `pnpm photos:local` writes before every `pnpm dev`, screenshots, coverage and the backend's local settings.

> **Frontend analogy:** the Go build cache is like Vite's `node_modules/.vite` pre-bundle cache. Without it, every start re-bundles every dependency; with it, only your own changed files are rebuilt. The named volume is what keeps that folder when the container is thrown away.

To start from cold, for example after a Go upgrade leaves the caches stale, stop the pipeline and run `docker volume rm servenupphotos-dev_go-build-cache servenupphotos-dev_go-mod-cache`. Avoid `down -v` for this: it also removes `pipeline-data`, the dev pipeline's settings.
