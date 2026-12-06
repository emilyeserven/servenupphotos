import {
  type SpotlightOrientation,
  albumsMutation,
} from "@servenup/client-pipeline/src/queries/organize";

/** What picking a spotlight zone's album saves. */
interface ZoneAlbumChange {
  /** The zone's ID, such as "homepage". */
  zone: string;
  /** The album the zone shows, by ID, or null for none. */
  album: string | null;
  /** Which photos the zone puts first; left out to keep the zone's current choice. */
  orientation?: SpotlightOrientation;
}

/**
 * Makes `album` the one the spotlight zone `zone` shows, or leaves the zone without one when it's
 * null, with the zone's orientation, as changes waiting for Commit.
 */
export const setZoneAlbumMutation = albumsMutation(
  "spotlight",
  ({ zone }: ZoneAlbumChange) => `/api/site-spotlight/zones/${encodeURIComponent(zone)}`,
  ({ album, orientation }) => ({ album, orientation }),
);
