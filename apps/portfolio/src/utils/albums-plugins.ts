import type { AlbumsExtension } from "#utils/albums-extension";
import { portfolioPlugins } from "#utils/plugins.gen";

/** Each switched-on plugin's section on the Albums page, with its plugin's ID, in the plugins' order. */
export const albumsExtensions: (AlbumsExtension & { id: string })[] = portfolioPlugins.flatMap(
  (p) => (p.albums ? [{ id: p.id, ...p.albums }] : []),
);
