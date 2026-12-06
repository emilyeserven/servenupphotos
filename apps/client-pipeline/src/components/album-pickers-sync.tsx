import { useEffect, useMemo } from "react";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import { setAlbumPickers } from "@servenup/shared/utils/album-pickers";

/**
 * Gives every page the albums the switched-on plugins pick the photos of (their manifests'
 * `albumPicker`, such as Smart Albums'), as the next Commit will have them; none while no such
 * plugin is on. Draws nothing.
 */
export function AlbumPickersSync() {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  const pickers = useMemo(
    () => manifests.flatMap((manifest) => manifest.albumPicker?.(data) ?? []),
    [manifests, data],
  );
  useEffect(() => setAlbumPickers(pickers), [pickers]);
  return null;
}
