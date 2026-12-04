// Lets `node --test` run the repository's TypeScript files, whose imports leave out the file's ending
// (`#utils/photos`, `@servenup/shared/utils/values`) and import JSON without an import attribute, as
// Vite and tsc allow; see test-aliases-hooks.mjs. Loaded with `--import` from each package's `test`
// script.
import { register } from "node:module";

register("./test-aliases-hooks.mjs", import.meta.url);
