/**
 * The names of the fields of a photo's JSON file that the pipeline reads or writes by name. The photo
 * files are read untyped, so use these instead of typing a field's name again. The fields themselves are
 * defined by the backend (`newPhotoJSON`), and the portfolio reads them as `PhotoData`.
 */

/** The photo JSON field that holds the photo's title. */
export const TITLE = "title";

/** The photo JSON field that holds the photo's file name, such as `DSCF0001.jpg`. */
export const FILE = "file";

/** The photo JSON field that holds the date and time the photo was taken, from its EXIF. */
export const CREATE_DATE = "createDate";

/** The JSON field the fixed time is written to; the EXIF `createDate` is kept as it is. */
export const CUSTOM_DATE = "customCreateDate";

/** The photo JSON field that holds the day the photo was added, as a date. */
export const ADDED_DATE = "addedDate";

/** The photo JSON field that holds where the photo was taken, from its EXIF GPS position. */
export const GPS_POSITION = "gpsPosition";

/** The photo JSON field that holds the GPS position chosen on the Photo page, which wins over the EXIF one. */
export const CUSTOM_GPS_POSITION = "customGpsPosition";

/** The photo JSON field naming the custom lens chosen for the photo on the Photo page, by its ID. */
export const CUSTOM_LENS = "customLens";

/**
 * The photo key that holds its spotlight focus points, which the Site Spotlight plugin keeps in
 * `site-spotlight/<photo id>.json`: `zones`, its focus point and placement for each spotlight zone
 * by zone ID, such as `{ "grid-header": { "focus": { "x": 30, "y": 70 }, "placement": null } }`,
 * and the older `focus` and `placement` a zone without its own uses.
 */
export const SPOTLIGHT = "spotlight";

/** The photo JSON field marking a photo as Undecided: `true`, or left out (or `null`) when it isn't. */
export const UNDECIDED = "undecided";

/**
 * The photo JSON field listing the areas pixelated on its versions, each `{ x, y, width, height,
 * blocks }` with `shape`, `edge`, `rotation` and `keep` when set (see `FaceBox`), so they can be
 * edited again; left out when none are.
 */
export const FACES = "faces";

/**
 * The photo JSON field marking a Lower Tier photo: `true`, or left out (or `null`) when it isn't. A
 * Lower Tier photo is one you like and may put in an album or a trip line, but that isn't shown
 * unless you choose to show it.
 */
export const LOWER_TIER = "lowerTier";

/** The photo's mark for editing it again: `{ reason, date }`, or `null` when it isn't marked. */
export const RE_EDIT = "reEdit";

/** The photographer-only notes: plain text the portfolio never shows, or `null` for none. */
export const NOTES = "notes";
