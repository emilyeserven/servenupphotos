import { onAlbumPickers, withPickedAlbums } from "#utils/album-pickers";
import { withGroupMembers } from "#utils/group-members";
import { albums, genres, tags } from "#utils/groups";
import { shownTiers } from "#utils/lower-tier";
import { withPhotoKey } from "#utils/photo-keys";
import { type Photo, type PhotoEntry, photosFromData } from "#utils/photos";
import { photoPlaces } from "#utils/places-photos";
import { photoSpotlights } from "#utils/site-spotlight-photos";

// ALLPHOTOS.local.json is made by `pnpm photos:local` (which `pnpm dev` runs) and git-ignored, so
// it's only there locally. A glob, unlike an import, doesn't fail when the file is missing.
const localData = Object.values(
  import.meta.glob<PhotoEntry[]>("@servenup/photo-data/photos/ALLPHOTOS.local.json", {
    eager: true,
    import: "default",
  }),
)[0];

/**
 * entries, each with the albums, tags and genres whose files list it, as `albums`, `tags` and
 * `genres` (`plugins/albums/docs/README.md`, `plugins/tags/docs/README.md`,
 * `plugins/genres/docs/README.md`), and its places from its
 * `places-photos/<id>.json`, as `places` (`plugins/places/docs/a-photos-places.md`), and its
 * spotlight focus points from its `site-spotlight/<id>.json`, as `spotlight`
 * (`plugins/site-spotlight/docs/README.md`).
 */
function photosWithGroups(entries: PhotoEntry[]): PhotoEntry[] {
  const withAlbums = withGroupMembers(entries, albums, "albums");
  const grouped = withGroupMembers(withGroupMembers(withAlbums, tags, "tags"), genres, "genres");
  return withPhotoKey(
    withPhotoKey(grouped, photoPlaces, "places"),
    photoSpotlights,
    "spotlight",
    null,
  );
}

const localPhotos = localData ? photosFromData(photosWithGroups(localData)) : [];

/**
 * The committed ALLPHOTOS.json. It's imported on its own, rather than with this module, so the
 * build puts it in a file of its own: the browser keeps it cached until the photo data changes, even
 * when the site's code does, and the other way round. Every module that reads `photos` waits for it
 * (a top-level await), so they all see the full list, as they did when it was built in.
 */
async function committedData(): Promise<PhotoEntry[]> {
  const data = await import("@servenup/photo-data/photos/ALLPHOTOS.json");
  return data.default as PhotoEntry[];
}

/**
 * The photos in ALLPHOTOS.local.json when there are any (the photos in flight, locally), or else
 * the photos in data/photos/ALLPHOTOS.json, which the "Combine photo data" workflow builds. Lower
 * Tier photos are left out unless **Show Lower Tier photos** is on on the Settings page.
 */
export const photos: Photo[] = shownTiers(
  localPhotos.length > 0 ? localPhotos : photosFromData(photosWithGroups(await committedData())),
);

/** Each photo's albums as its own file lists them, before any plugin picked it for more. */
const ownAlbums = new Map(photos.map((photo) => [photo, photo.albums]));

/**
 * Puts each photo in the albums the switched-on plugins pick it for, such as Smart Albums, when the
 * portfolio sets them at load (`registerAlbumPickers` in main.tsx), after this list was read. It changes
 * each photo's `albums` in place, so every module that already holds the list or one of its photos
 * sees them too.
 */
onAlbumPickers(() => {
  const own = photos.map((photo) => ({ ...photo, albums: ownAlbums.get(photo) ?? photo.albums }));
  const picked = withPickedAlbums(own);
  photos.forEach((photo, index) => {
    photo.albums = picked[index]?.albums ?? photo.albums;
  });
});
