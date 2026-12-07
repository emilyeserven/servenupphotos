/**
 * Every kind of combined data, photos first: each is a folder of JSON files that Commit combines
 * into one list (see `KIND_INFO`). This is the one list of them in the pipeline's UI; the backend
 * keeps its own in `dataKinds` (apps/be-pipeline/internal/github/kinds.go), and the workflow and
 * `pnpm photos:local` read `scripts/data-kinds.json`. Adding a kind is one entry here and one in
 * `KIND_INFO`.
 */
const COMBINED_KINDS = [
  "photos",
  "albums",
  "albumlayouts",
  "tags",
  "genres",
  "places",
  "localizations",
  "metainfo",
  "cameras",
  "lensoverrides",
  "lenses",
  "lensesphotos",
  "captions",
  "trips",
  "likes",
  "triplines",
  "graph",
  "gearphotos",
  "instagram",
  "instagramnotstored",
  "photobooks",
  "booklayouts",
  "plugins",
  "gridviews",
  "appearance",
  "bio",
  "compare",
  "photosets",
  "placesphotos",
  "rawvsedited",
  "relatedphotos",
  "sitespotlight",
  "smartalbums",
] as const;

/** A kind of combined data, by its name, which is also its folder in the data folder unless `KIND_INFO` names another. */
export type CombinedKind = (typeof COMBINED_KINDS)[number];

/** Every kind but photos, whose files the photo data pull request lists as groups. */
export type GroupKind = Exclude<CombinedKind, "photos">;

/** Every kind but photos, in order. */
export const GROUP_KINDS = COMBINED_KINDS.filter((kind): kind is GroupKind => kind !== "photos");

/** How a kind of combined data is named and stored. */
interface KindInfo {
  /** The combined list Commit builds from the kind's files, in its folder. */
  file: string;
  /** The kind's heading in Photos in Flight. */
  heading: string;
  /** One of the kind's files, as the sync button counts them: "3 albums". */
  pending: string;
  /** Its folder in the data folder, when it isn't the kind's name, as a plugin's `trips-lines`, `photo-sets`, `gear-photos`, `books`, `camera-overrides` and `metadata-groups` aren't. */
  folder?: string;
}

/** Each kind's combined list and names. */
export const KIND_INFO: Record<CombinedKind, KindInfo> = {
  photos: { file: "ALLPHOTOS.json", heading: "Photos", pending: "image" },
  albums: { file: "ALLALBUMS.json", heading: "Albums", pending: "album" },
  albumlayouts: {
    file: "ALBUMLAYOUTS.json",
    heading: "Album layouts",
    pending: "album layout",
    folder: "album-layouts",
  },
  tags: { file: "ALLTAGS.json", heading: "Tags", pending: "tag" },
  genres: { file: "ALLGENRES.json", heading: "Photographic genres", pending: "genre" },
  places: { file: "PLACES.json", heading: "Places", pending: "place" },
  localizations: { file: "LOCALIZATIONS.json", heading: "Localizations", pending: "localization" },
  metainfo: {
    file: "METADATAGROUPS.json",
    heading: "Metadata groups",
    pending: "metadata group",
    folder: "metadata-groups",
  },
  cameras: {
    file: "CAMERAOVERRIDES.json",
    heading: "Camera overrides",
    pending: "camera override",
    folder: "camera-overrides",
  },
  lensoverrides: {
    file: "CAMERAOVERRIDESLENSES.json",
    heading: "Lens overrides",
    pending: "lens override",
    folder: "camera-overrides-lenses",
  },
  lenses: { file: "LENSES.json", heading: "Custom lenses", pending: "custom lens file" },
  lensesphotos: {
    file: "LENSESPHOTOS.json",
    heading: "Photos' custom lenses",
    pending: "photo's custom lens",
    folder: "lenses-photos",
  },
  captions: { file: "CAPTIONS.json", heading: "Caption templates", pending: "caption template" },
  trips: { file: "TRIPS.json", heading: "Trips", pending: "Trip" },
  likes: { file: "LIKES.json", heading: "User likes", pending: "user likes list" },
  triplines: {
    file: "TRIPSLINES.json",
    heading: "Trip lines",
    pending: "trip line",
    folder: "trips-lines",
  },
  graph: { file: "GRAPH.json", heading: "Graph presets", pending: "graph preset" },
  gearphotos: {
    file: "GEARPHOTOS.json",
    folder: "gear-photos",
    heading: "Gear pictures",
    pending: "gear picture",
  },
  instagram: { file: "INSTAGRAM.json", heading: "Instagram calendar", pending: "Instagram photo" },
  instagramnotstored: {
    file: "INSTAGRAMNOTSTORED.json",
    heading: "Not Stored posts",
    pending: "Not Stored post",
    folder: "instagram-notstored",
  },
  photobooks: {
    file: "BOOKS.json",
    folder: "books",
    heading: "Photo books",
    pending: "photo book",
  },
  booklayouts: {
    file: "BOOKSLAYOUTS.json",
    folder: "books-layouts",
    heading: "Standard photo book layouts",
    pending: "standard layouts file",
  },
  plugins: { file: "PLUGINS.json", heading: "Plugin switches", pending: "plugin switch" },
  gridviews: {
    file: "GRIDVIEWS.json",
    heading: "Grid views",
    pending: "Grid view switch",
    folder: "grid-views",
  },
  appearance: { file: "APPEARANCE.json", heading: "Portfolio look", pending: "portfolio look" },
  bio: { file: "ALLBIO.json", heading: "Bio", pending: "bio" },
  compare: { file: "COMPARE.json", heading: "Compare groups", pending: "compare mark" },
  photosets: {
    file: "PHOTOSETS.json",
    heading: "Photo Sets",
    pending: "Photo Set",
    folder: "photo-sets",
  },
  placesphotos: {
    file: "PLACESPHOTOS.json",
    heading: "Photos' places",
    pending: "photo's places",
    folder: "places-photos",
  },
  rawvsedited: {
    file: "RAWVSEDITED.json",
    heading: "Unedited originals",
    pending: "unedited original",
    folder: "raw-vs-edited",
  },
  relatedphotos: {
    file: "RELATEDPHOTOS.json",
    heading: "Related photos",
    pending: "related photos file",
    folder: "related-photos",
  },
  sitespotlight: {
    file: "SITESPOTLIGHT.json",
    heading: "Photos' spotlight focus points",
    pending: "photo's spotlight focus",
    folder: "site-spotlight",
  },
  smartalbums: {
    file: "SMARTALBUMS.json",
    heading: "Smart Albums",
    pending: "Smart Album",
    folder: "smart-albums",
  },
};

/** An object with value(kind) for each of kinds, by kind. */
export function byKind<K extends CombinedKind, V>(
  kinds: readonly K[],
  value: (kind: K) => V,
): Record<K, V> {
  return Object.fromEntries(kinds.map((kind) => [kind, value(kind)])) as Record<K, V>;
}

/** The kind of combined data whose folder is named folder, if any. */
export function kindInFolder(folder: string): CombinedKind | undefined {
  return COMBINED_KINDS.find((kind) => (KIND_INFO[kind].folder ?? kind) === folder);
}
