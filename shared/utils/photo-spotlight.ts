import type { PhotoSpotlight, SpotlightFocus, ZoneFocus } from "#utils/photos";

/** A photo's spotlight focus points as the portfolio reads them off the photo. */
interface SpotlightFields {
  /** The point kept in view in a zone without its own; null for the middle. */
  spotlightFocus: SpotlightFocus | null;
  /** Where on the screen that point goes; null for the middle. */
  spotlightPlacement: SpotlightFocus | null;
  /** Its own focus point and placement for each spotlight zone, by zone ID. */
  zoneFocus: Record<string, ZoneFocus>;
}

/** Each zone's focus point and placement, with a missing one as the middle. */
function zoneFocuses(raw: Record<string, Partial<ZoneFocus>>): Record<string, ZoneFocus> {
  return Object.fromEntries(
    Object.entries(raw).map(([zone, { focus = null, placement = null }]) => [
      zone,
      { focus, placement },
    ]),
  );
}

/**
 * The focus points in a photo's `spotlight`, from the Site Spotlight plugin's
 * `site-spotlight/<photo id>.json`; a photo without one, or with a part missing, uses the middle
 * and has no zone of its own.
 */
export function spotlightFields(spotlight: PhotoSpotlight | null | undefined): SpotlightFields {
  const { focus = null, placement = null, zones = {} } = spotlight ?? {};
  return { spotlightFocus: focus, spotlightPlacement: placement, zoneFocus: zoneFocuses(zones) };
}
