import {
  type Appearance,
  DEFAULT_APPEARANCE,
  isAppearance,
} from "@servenup/appearance-shared/src/utils/appearance";
import { settingEntries, settingMutations } from "@servenup/client-pipeline/src/queries/data-files";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";

const lookEntries = settingEntries("appearance", isAppearance);

/** The portfolio's look as the next Commit will have it: APPEARANCE.json with the changes since, or the default look. */
export function savedAppearance(data: CombinedData | undefined): Appearance {
  return lookEntries(data)[0] ?? DEFAULT_APPEARANCE;
}

/** Saves the portfolio's look as a change waiting for Commit (`appearance/site.json`). */
export const saveAppearanceMutation = settingMutations<Appearance>("appearance").save;
