---
paths:
  - "docs/**"
  - "plugins/*/docs/**"
  - ".claude/skills/**"
---

# Ideas in docs, details in code

A shared doc explains what a feature is for, how it fits together, its rules and its gotchas; it doesn't keep a line per slot, field, route or plugin. Those live in the code's comment where they're defined, and the generated `docs/reference/` lists them (`docs/reference-docs.md`, `pnpm docs:gen`). Link the reference instead of copying from it, and use at most one plugin as an example. A detail about one plugin goes in that plugin's own `docs/`. Never edit `docs/reference/`; change the code or its comment.
