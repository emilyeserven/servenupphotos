---
paths:
  - "apps/**"
  - "shared/**"
  - "plugins/**"
---

# Package imports

Import another workspace package by its name (`@servenup/shared/utils/words`, `@servenup/photo-data/photos/ALLPHOTOS.json`, `@servenup/client-pipeline/src/components/ui/button` from a plugin), never by a relative path out of the package. Inside a package, import a file in another folder with the package's own `#folder/…` import (`#components/…`, `#utils/…`, `#queries/…`), listed in its `package.json` `imports`; a relative import only reaches the same folder (`./queue`). A new top-level folder gets its own `#folder/*` entry, copied from a neighbor. A plugin part may import the host it plugs into, `shared/`, the photo data and its own plugin's `shared` part, never another plugin or another part of its own. The `servenup/package-imports` lint rule fails on each of these (`docs/plugin-architecture.md#package-imports`).
