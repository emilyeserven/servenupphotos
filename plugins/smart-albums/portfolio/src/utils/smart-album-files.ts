import committedSmartAlbums from "@servenup/photo-data/smart-albums/SMARTALBUMS.json";
import { albums } from "@servenup/shared/utils/groups";
import { localFile } from "@servenup/shared/utils/localize";
import {
  isSmartAlbumFile,
  type SmartAlbum,
  smartAlbumsOf,
} from "@servenup/smart-albums-shared/src/utils/smart-album-files";
import { smartAlbumPicker } from "@servenup/smart-albums-shared/src/utils/smart-albums";

/**
 * The Smart Albums' files the portfolio shows, from SMARTALBUMS.json. Like ALLPHOTOS.local.json,
 * SMARTALBUMS.local.json is git-ignored and only there locally, and wins when it is.
 */
const smartFiles: readonly unknown[] =
  localFile(
    import.meta.glob<unknown[]>("@servenup/photo-data/smart-albums/SMARTALBUMS.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedSmartAlbums as unknown[]);

/** The Smart Albums of the portfolio's albums, leaving out files whose album is gone. */
const smartAlbums: SmartAlbum[] = smartAlbumsOf(
  smartFiles.filter(isSmartAlbumFile),
  new Set(albums.map((album) => album.id)),
);

/** Puts the portfolio's photos in the Smart Albums whose rules they match, with its own Trips. */
export const smartAlbumsPicker = smartAlbumPicker(smartAlbums);
