# Storybook

Every React component in the repository has a Storybook story beside it (`<component file>.stories.tsx`), shown in one of two Storybooks: the pipeline's (`apps/client-pipeline/.storybook`, `pnpm --filter @servenup/client-pipeline storybook`, port 6006) and the portfolio's (`apps/portfolio/.storybook`, `pnpm --filter @servenup/portfolio storybook`, port 6007).

> **Frontend analogy:** each Storybook is a second Vite app with the same `vite.config.ts` as its host, whose pages are the stories instead of the routes.

## Which Storybook shows which stories

There's one Storybook per host app, because each host draws with its own Tailwind theme (`#styles.css`), and two themes can't share one page:

- The pipeline's shows `apps/client-pipeline/src`, every plugin's `client-pipeline` part, and the shared components (`shared/components` and each plugin's `shared` part), under **Pipeline**, **Plugins** and **Shared**.
- The portfolio's shows `apps/portfolio/src`, every plugin's `portfolio` part, and the same shared components, under **Portfolio**, **Plugins** and **Shared**.

So a shared component can be checked in both apps' styles. Route files aren't components here: a page is checked with `pnpm shot`, and its parts (in `components/` and `-components/` folders) get stories.

## What every story gets

Each host's `.storybook/preview.tsx` draws every story inside the providers the app's `main.tsx` and `__root.tsx` give every page, so a story needs no decorators of its own:

- A TanStack Router with one page, from `StoryFrame` (`shared/components/story-frame.tsx`), so `Link`, `useNavigate` and `useSearch` work. A component that reads a route's params sets the route it sits on: `parameters: { route: { path: "/albums/$id", url: "/albums/japan" } }`.
- A fresh TanStack Query cache per story, with retries off.
- The pipeline's `TooltipProvider` and Gear & settings info slots; the portfolio's `ThemeProvider` and script display.
- A **Theme** button in the toolbar for light and dark.

In the pipeline's Storybook (`pnpm storybook`), `/api` requests are answered from the same sample answers as `pnpm shot` (`scripts/storybook-api.mjs`, from `scripts/screenshot-fixtures.mjs`), so a component that loads data shows it. A static build (`pnpm build-storybook`) has no server, so those stories show their loading or error states. The portfolio reads its photo data at build time, so its stories show real data either way.

> **Frontend analogy:** the `/api` answers are a dev-server middleware, like MSW but on the Vite server, so nothing in the stories knows about it.

## Writing a story

Stories use CSF 3 (`Meta` and `StoryObj` from `@storybook/react-vite`), not Storybook 11's CSF factories: a factory story imports its Storybook's preview, and a shared component's story can't import a host (`.claude/skills/plugin-architecture/SKILL.md`). Storybook's `csf-factories` codemod can move them all once that changes.

```tsx
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ClearFilterButton } from "#components/clear-filter-button";

const meta = {
  component: ClearFilterButton,
  args: { label: "Clear When", onClear: fn() },
} satisfies Meta<typeof ClearFilterButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button beside a filter that's set. */
export const Default: Story = {};
```

- One story file per component file, next to it, importing it with the package's `#…` import. Every exported component in the file gets at least one story; a second export uses `render`.
- Callbacks are `fn()`, so the **Actions** panel logs them.
- Photos come from the committed photo data: `photos` from `@servenup/shared/utils/all-photos`.
- A story's export has a doc comment saying which state it shows.
- `pnpm check stories` fails on a component file without a story beside it.
- Sample data that several stories need goes in a story helper in a `utils/` or `-utils/` folder, such as `StoryCombinedData` (`apps/client-pipeline/src/utils/story-combined.tsx`), which draws its `children` once the data is read. In a plugin, a helper that draws is a component file and is named in PascalCase (`StoryBook.tsx`).
- A story may draw a `<Slot id>` to show what plugins put there; the slot check (`pnpm check plugin-lists`) leaves stories out when it counts where each slot is used.

## Props in Controls

TypeScript 7.0 has no compiler API for Storybook to read props with, so each `main.ts` turns server-side docgen off and reads props with `react-docgen` instead ([Storybook: TypeScript 7](https://storybook.js.org/docs/configure/integration/typescript#typescript-7)). Once the repository is on TypeScript 7.1, remove `features.docgenServer` and `typescript.reactDocgen` from both `main.ts` files and set `typescript.docgenSpecifier` as that page says.
