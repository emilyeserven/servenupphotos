---
paths:
  - "apps/**"
  - "shared/**"
  - "plugins/**"
---

# Package imports

Import another workspace package by its name (`@servenup/shared/utils/words`, `@servenup/photo-data/photos/ALLPHOTOS.json`, `@servenup/client-pipeline/src/components/ui/button` from a plugin), never by a relative path out of the package. Inside a package, import every file with the package's own `#folder/…` import (`#components/…`, `#utils/…`, `#queries/…`), listed in its `package.json` `imports`, even one in the same folder: there are no relative imports (`./queue`), except a Vite asset import with a query from the same folder (`./prompt.md?raw`), which fallow can't follow through `#…`. A new top-level folder gets its own `#folder/*` entry, copied from a neighbor, and a file outside every folder (such as the portfolio's `private-notes.ts` or a plugin's `vite.ts`) gets its own entry (`#private-notes`, `#vite`). A plugin part may import the host it plugs into, `shared/`, the photo data and its own plugin's `shared` part, never another plugin or another part of its own. The `servenup/package-imports` lint rule fails on each of these (`docs/plugin-architecture.md#package-imports`).
