import { usePluginManifests } from "#hooks/use-plugin-manifests";

/**
 * Whether a switched-on plugin notes how names are written locally (its manifest's
 * `localizesNames`), so the romanization, local pronunciation and local script fields show. False
 * while the plugins are loading, and while the Localizations plugin is off.
 */
export function useNamesLocalized(): boolean {
  return usePluginManifests().manifests.some((manifest) => manifest.localizesNames);
}
