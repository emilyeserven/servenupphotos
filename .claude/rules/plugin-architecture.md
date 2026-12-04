---
paths:
  - "apps/**"
  - "shared/**"
  - "plugins/**"
---

# Plugin architecture

Hosts live in `apps/`, shared code in `shared/`, plugins in `plugins/<plugin-name>/<part>/`. A host imports only `shared/`, `shared/` imports only itself, and a plugin imports hosts, `shared/` and its own plugin. Follow the `plugin-architecture` skill for where a file goes and how to add a plugin.
