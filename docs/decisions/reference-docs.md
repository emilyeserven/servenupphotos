# Reference docs are generated

Decided 2026-12-06: the long lists in the shared docs (slots, manifest fields, Go plugin fields, data kinds, plugin pages, routes, photo fields) are written from the code into git-ignored `docs/reference/` files, and the hand-written docs explain ideas and link to them.

## Context

Shared docs, `docs/plugin-architecture.md` above all, held a line for every slot, every manifest field and every hook, often with each plugin that used it. Nearly every plugin pull request added to those paragraphs, so two open at once conflicted, and the lists drifted from the code. `docs/plugin-architecture.md` was edited by 32 pull requests in 60 days, more than any other file in `docs/`.

## Decision

- Each list is a module in `scripts/reference/`, run by `pnpm docs:gen` (`scripts/docs-gen.mjs`), reading the code and its comments ([Reference docs](../reference-docs.md)).
- The files are git-ignored and written before use: at the start of `pnpm check` and in the session start hook, like the generated plugin lists ([Generated plugin lists aren't committed](generated-plugin-lists.md)).
- `pnpm check reference-docs` fails on an entry without a comment and on a committed reference file.
- Shared docs keep intent, rules and gotchas, with one example where it helps, and link to the reference for the full list. Plugin details stay in each plugin's own docs.

## Consequences

- A pull request that adds a slot or a manifest field edits only the code and its comment, which sits beside the other new lines it already adds.
- The references can't be read on GitHub or before `pnpm docs:gen` runs on a fresh clone; links to them from the docs show as missing there.
- Readers open a second page for exact names. Docs still need to say why, since the code can't.

Weighed and not chosen: committing the generated files with a staleness check, which still conflicts when two pull requests add entries next to each other, and merge drivers, which GitHub's merge button doesn't run.
