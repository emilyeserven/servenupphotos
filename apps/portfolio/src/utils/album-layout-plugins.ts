import { portfolioPlugins } from "#utils/plugins.gen";
import type { AlbumLayout } from "@servenup/shared/utils/album-layouts";

/** Every plugin's album layouts by album ID, read the first time one is asked for. */
let byId: ReadonlyMap<string, AlbumLayout> | undefined;

/**
 * The covers and layout this build's plugins keep for the album with this ID (their manifests'
 * `albumLayouts`); none while the Album Layouts plugin is off. They're read on the first call
 * rather than at load, since the plugins' pages import this file while `plugins.gen.ts` is still
 * loading them.
 */
export function albumLayoutOf(id: string): AlbumLayout | undefined {
  byId ??= new Map(
    portfolioPlugins.flatMap((plugin) => plugin.albumLayouts ?? []).map((file) => [file.id, file]),
  );
  return byId.get(id);
}
