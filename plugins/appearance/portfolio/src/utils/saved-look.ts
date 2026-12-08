import { type Appearance, isAppearance } from "@servenup/appearance-shared/src/utils/appearance";
import { localFile } from "@servenup/shared/utils/localize";

// APPEARANCE.json is there once a look has been committed, and APPEARANCE.local.json only locally
// (`pnpm photos:local`); a glob doesn't fail when they're missing.
const committed = Object.values(
  import.meta.glob<unknown[]>("@servenup/photo-data/appearance/APPEARANCE.json", {
    eager: true,
    import: "default",
  }),
)[0];
const local = localFile(
  import.meta.glob<unknown[]>("@servenup/photo-data/appearance/APPEARANCE.local.json", {
    eager: true,
    import: "default",
  }),
);

/**
 * The look saved in the pipeline's Settings → Appearance, for what the site reads from it as it
 * runs, such as its main features; undefined with none saved. Its colors, font and corners are
 * written into the page by the build step instead (`vite.ts`).
 */
export const SAVED_LOOK: Appearance | undefined = (local ?? committed ?? []).find(isAppearance);
