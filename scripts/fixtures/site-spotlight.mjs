// Sample answers for the Site Spotlight plugin's route (plugins/site-spotlight/be-pipeline/zones.go).
import { pendingSave } from "./shared.mjs";

/** The sample answers for the Site Spotlight plugin's route, keyed "METHOD /api/path". */
export function siteSpotlightFixtures() {
  return {
    "PUT /api/site-spotlight/zones/homepage": { ...pendingSave(), files: 2 },
  };
}
