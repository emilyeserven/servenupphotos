import { mutationOptions } from "@tanstack/react-query";
import { settingEntries, settingMutations } from "#queries/data-files";
import type { CombinedData } from "#queries/photos";
import { requestJson } from "#queries/request";
import {
  type Appearance,
  DEFAULT_APPEARANCE,
  type Logo,
  isAppearance,
} from "@servenup/shared/utils/appearance";

const lookEntries = settingEntries("appearance", isAppearance);

/** The portfolio's look as the next Commit will have it: APPEARANCE.json with the changes since, or the default look. */
export function savedAppearance(data: CombinedData | undefined): Appearance {
  return lookEntries(data)[0] ?? DEFAULT_APPEARANCE;
}

/** Saves the portfolio's look as a change waiting for Commit (`appearance/site.json`). */
export const saveAppearanceMutation = settingMutations<Appearance>("appearance").save;

/** Puts a logo in R2 right away, as it is, answering with its link and size for the look to point at. */
export const uploadLogoMutation = mutationOptions({
  mutationKey: ["appearance", "logo"],
  mutationFn: (image: File) => {
    const body = new FormData();
    body.append("image", image);
    return requestJson<Logo>("/api/appearance/logo", { method: "POST", body });
  },
});
