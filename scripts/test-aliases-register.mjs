// Lets `node --test` run the apps' TypeScript files that import with the `@/`, `@shared/` and
// `@data/` path aliases (Vite and tsc resolve them; Node doesn't). Loaded with `--import` from each app's
// `test` script, which runs in the app's folder. `@/` is the app's own `src`; `@shared/` is
// shared/ and `@data/` the committed photo data, whichever package is testing.
import { register } from "node:module";

register("./test-aliases-hooks.mjs", import.meta.url, { data: { cwd: process.cwd() } });
