import { portfolioPlugins } from "#utils/plugins.gen";
import { setMetaGroups } from "@servenup/shared/utils/metadata-groups";

/**
 * Gives the Grid's filters and Numbers every metadata group this build's plugins keep (their
 * manifests' `metaGroups`); none when the Metadata Groups plugin is off.
 */
export function registerMetaGroups(): void {
  setMetaGroups(portfolioPlugins.flatMap((plugin) => plugin.metaGroups ?? []));
}
