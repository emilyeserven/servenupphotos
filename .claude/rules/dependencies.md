# Dependencies

Every npm version lives in the pnpm catalog in `pnpm-workspace.yaml` ([pnpm catalogs](https://pnpm.io/catalogs)). A package.json lists `"name": "catalog:"` for an npm package and `"workspace:*"` for one of the repo's own, never a version. Add a new package to the catalog first, in alphabetical order, then name it with `catalog:` in each package that uses it. `pnpm check catalog` fails on a version written in a package.json.
