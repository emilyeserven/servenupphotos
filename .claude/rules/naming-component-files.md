---
paths:
  - "apps/**"
  - "shared/**"
  - "plugins/**"
---

# Component file names

A React component's file is named for the component it exports, in PascalCase: `PrintCheckCard.tsx`, not `print-check-card.tsx`. A file that exports more than one is named for the main one (`QueueTab.tsx` holds `QueueTabTrigger` and `QueueTabPanel`). Everything else stays kebab-case: route files (TanStack Router reads their names as paths), hooks (`use-print-check.ts`), utils, stores and constants, and shadcn's generated `components/ui/`. Older code in `apps/` and `shared/` is still kebab-case; rename a component's file when it moves (into a plugin or another folder), in the same pull request. `pnpm check component-names` fails on a kebab-case component file in `plugins/`.
