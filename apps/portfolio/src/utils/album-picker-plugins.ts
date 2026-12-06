import { portfolioPlugins } from "#utils/plugins.gen";
import { setAlbumPickers } from "@servenup/shared/utils/album-pickers";

/**
 * Puts the photos in the albums this build's plugins pick them for (their manifests'
 * `albumPicker`), such as Smart Albums; none when no such plugin is on. Runs once at load, before
 * the first page draws.
 */
export function registerAlbumPickers(): void {
  setAlbumPickers(portfolioPlugins.flatMap((plugin) => plugin.albumPicker ?? []));
}
