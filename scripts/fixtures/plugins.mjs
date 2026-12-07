// Sample answers for the routes in routes_plugins.go: the plugins compiled into the backend and
// their switches and how much data each has.

/** The Album Layouts plugin, switched on, as GET /api/plugins lists it. */
const ALBUM_LAYOUTS = {
  id: "album-layouts",
  name: "Album Layouts",
  description:
    "Picks each album's cover photos for the portfolio's Albums page, and lays out its page in rows of photos with text above and below.",
  icon: "layout-template",
  enabled: true,
  switchedOn: true,
  requires: ["albums"],
};

/** The Albums plugin, switched on, as GET /api/plugins lists it. */
const ALBUMS = {
  id: "albums",
  name: "Albums",
  description:
    "The Albums pages and Album Suggestions in the pipeline, and the Albums pages on the portfolio.",
  icon: "book-image",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Analytics plugin (Umami on the portfolio), switched on, as GET /api/plugins lists it. */
const ANALYTICS = {
  id: "analytics",
  name: "Analytics",
  description:
    "Counts visits to the published portfolio with Umami, one page view per page, plus events for likes and filter changes.",
  icon: "chart-line",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Appearance plugin, switched on, as GET /api/plugins lists it. */
const APPEARANCE = {
  id: "appearance",
  name: "Appearance",
  description:
    "Changes the portfolio's look: its colors in light and dark, its font and how round its corners are, with a preview.",
  icon: "palette",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Bio plugin, switched on, as GET /api/plugins lists it. */
const BIO = {
  id: "bio",
  name: "Bio",
  description:
    "Writes the bio the portfolio will show about you, with your self-portraits and photos in order.",
  icon: "user-round",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Photo Books plugin, switched on, as GET /api/plugins lists it. */
const BOOKS = {
  id: "books",
  name: "Photo Books",
  description:
    "Lays out photo books page by page, with their covers, layouts and Places Index, saves them as a PDF for printing or Blurb, and shows the chosen ones on the portfolio's Books page.",
  icon: "book-open",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Camera Overrides plugin, switched on, as GET /api/plugins lists it. */
const CAMERA_OVERRIDES = {
  id: "camera-overrides",
  name: "Camera Overrides",
  description:
    "Writes better names and values over what a camera's or a lens's EXIF says, such as a lens's real name for an adapted manual lens.",
  icon: "sliders-horizontal",
  enabled: true,
  switchedOn: true,
  requires: [],
  fieldRules: true,
};

/** The Caption Templates plugin, switched on, as GET /api/plugins lists it. */
const CAPTIONS = {
  id: "captions",
  name: "Caption Templates",
  description:
    "Writes captions for social media posts and the Photo Book from templates with placeholders for a photo's fields.",
  icon: "message-square-text",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Changelog plugin, switched on, as GET /api/plugins lists it. */
const CHANGELOG = {
  id: "changelog",
  name: "Changelog",
  description:
    "Lists what changed in the pipeline and the portfolio, from the pull requests merged into the repository in Settings, by day.",
  icon: "history",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Color plugin (the portfolio's Color page), switched on, as GET /api/plugins lists it. */
const COLOR = {
  id: "color",
  name: "Color",
  description:
    "Adds the portfolio's Color page, which shows the photos on a color wheel or a black-to-white chart.",
  icon: "palette",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Compare plugin, switched on, as GET /api/plugins lists it. */
const COMPARE = {
  id: "compare",
  name: "Compare",
  description:
    "Weighs similar photos head-to-head in compare groups to pick which to post, finds near duplicates, and keeps the photos that didn't win off the portfolio.",
  icon: "scale",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Face Pixelation plugin, switched on, as GET /api/plugins lists it. */
const FACE_PIXELATION = {
  id: "face-pixelation",
  name: "Face Pixelation",
  description:
    "Finds or draws faces on a photo and hides them behind blocks of color on every version, from the Photo page.",
  icon: "scan-face",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Gear Pictures plugin, switched on, as GET /api/plugins lists it. */
const GEAR_PHOTOS = {
  id: "gear-photos",
  name: "Gear Pictures",
  description:
    "Gives your cameras and lenses their own pictures and a few words, shown in the Gear & settings info pane.",
  icon: "camera",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Genres plugin, switched on, as GET /api/plugins lists it. */
const GENRES = {
  id: "genres",
  name: "Genres",
  description: "The Genres pages, Reorganize Genres and Genre Suggestions in the pipeline.",
  icon: "shapes",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Graph plugin, switched on, as GET /api/plugins lists it. */
const GRAPH = {
  id: "graph",
  name: "Graph",
  description:
    "Adds the portfolio's Graph page, where visitors graph your photos' counts, and the Graph Presets page for its ready-made graphs.",
  icon: "chart-column",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Grid plugin (the portfolio's Grid), switched on, as GET /api/plugins lists it. */
const GRID = {
  id: "grid",
  name: "Grid",
  icon: "grid-3x3",
  description:
    "Adds the portfolio's Grid, which shows every photo as tiles or as a sortable table of their details, with filters and sorts.",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Hermes plugin, switched on, as GET /api/plugins lists it. */
const HERMES = {
  id: "hermes",
  name: "Hermes",
  description:
    "Sends the pipeline's prompts to Hermes Agent and puts its answer in the answer box, with the model you pick.",
  icon: "bot",
  enabled: true,
  switchedOn: true,
  requires: [],
  needsLlm: true,
};

/** The Instagram plugin, switched on, as GET /api/plugins lists it. */
const INSTAGRAM = {
  id: "instagram",
  name: "Instagram",
  description:
    "Plans one photo a day for Instagram on a calendar, with a preview of the feed's grid and the posts still to put up.",
  icon: "calendar-days",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Custom Lenses plugin, switched on, as GET /api/plugins lists it. */
const LENSES = {
  id: "lenses",
  name: "Custom Lenses",
  description:
    "Adds lenses the EXIF doesn't name well, such as manual lenses, to pick for a photo, with their focal length and aperture.",
  icon: "aperture",
  enabled: true,
  switchedOn: true,
  requires: [],
  fieldRules: true,
};

/** The Likes plugin, switched on, as GET /api/plugins lists it. */
const LIKES = {
  id: "likes",
  name: "Likes",
  description:
    "Lets visitors like photos on the portfolio and list them on My Likes, imports the lists they send, and finds the photos several of them liked.",
  icon: "heart",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Localizations plugin, switched on, as GET /api/plugins lists it. */
const LOCALIZATIONS = {
  id: "localizations",
  name: "Localizations",
  description:
    "Notes how countries, states, cities, places and relation words are written and said where they are, and asks an LLM to fill in the missing ones.",
  icon: "languages",
  enabled: true,
  switchedOn: true,
  requires: ["places"],
};

/** The Lucky plugin (the portfolio's Lucky page), switched on, as GET /api/plugins lists it. */
const LUCKY = {
  id: "lucky",
  name: "Lucky",
  description:
    "Adds the portfolio's Lucky page, which shows a few rows of photos picked at random.",
  icon: "clover",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Maps plugin, switched on, as GET /api/plugins lists it. */
const MAPS = {
  id: "maps",
  name: "Maps",
  icon: "map",
  description:
    "Adds the portfolio's Map, which plots your photos by where they were taken, and a page for each place.",
  enabled: true,
  switchedOn: true,
  requires: ["places"],
};

/** The Metadata Groups plugin, switched on, as GET /api/plugins lists it. */
const METADATA_GROUPS = {
  id: "metadata-groups",
  name: "Metadata Groups",
  description:
    "Names groups of the photos' cameras, lenses and settings, such as wide-angle focal lengths, for the portfolio's filters and Numbers page.",
  icon: "aperture",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Photo Sets plugin, switched on, as GET /api/plugins lists it. */
const PHOTO_SETS = {
  id: "photo-sets",
  name: "Photo Sets",
  description:
    "Keeps a few photos together as one marker on the portfolio's map, however far in or out it's zoomed.",
  icon: "layers",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Post Directly to Instagram plugin, switched on, as GET /api/plugins lists it. */
const POST_TO_INSTAGRAM = {
  id: "post-to-instagram",
  name: "Post Directly to Instagram",
  description:
    "Queues planned posts and posts them to Instagram at their time, with the token saved here.",
  icon: "send",
  enabled: true,
  switchedOn: true,
  requires: ["instagram"],
};

/** The Places plugin, switched on, as GET /api/plugins lists it. */
const PLACES = {
  id: "places",
  name: "Places",
  description:
    "Names the places photos were taken, their cities, states and countries, and their GPS positions and areas.",
  icon: "map-pin",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Printing plugin, switched on, as GET /api/plugins lists it. */
const PRINTING = {
  id: "printing",
  name: "Printing",
  description: "Checks how clear a photo prints at a size, and keeps a print queue from one album.",
  icon: "printer",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Quality Check plugin, switched on, as GET /api/plugins lists it. */
const QUALITY_CHECK = {
  id: "quality-check",
  name: "Quality Check",
  description:
    "Checks photos' crops, license plates, faces and places before they're posted, flagging the ones that fail for re-edit.",
  icon: "shield-check",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Raw vs Edited plugin, switched on, as GET /api/plugins lists it. */
const RAW_VS_EDITED = {
  id: "raw-vs-edited",
  name: "Raw vs Edited",
  description:
    "Keeps each photo's unedited original to compare with the edit, and shows the ones you pick on the portfolio's Raw vs Edited page.",
  icon: "square-split-horizontal",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Related Photos plugin, switched on, as GET /api/plugins lists it. */
const RELATED_PHOTOS = {
  id: "related-photos",
  name: "Related Photos",
  description:
    "Finds the photos like each one, or picks them by hand, for the portfolio's More like this drawer.",
  icon: "gallery-horizontal",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Site Spotlight plugin, switched on, as GET /api/plugins lists it. */
const SITE_SPOTLIGHT = {
  id: "site-spotlight",
  name: "Site Spotlight",
  description:
    "Pick the album each spotlight zone of the portfolio shows, such as behind the homepage, and where each photo is cropped.",
  icon: "sparkles",
  enabled: true,
  switchedOn: true,
  requires: ["albums"],
};

/** The Smart Albums plugin, switched on, as GET /api/plugins lists it. */
const SMART_ALBUMS = {
  id: "smart-albums",
  name: "Smart Albums",
  description:
    "Fills an album with every photo its saved rules match, such as every vertical photo from a Trip, rather than photos picked by hand.",
  icon: "wand-sparkles",
  enabled: true,
  switchedOn: true,
  requires: ["albums"],
};

/** The Stats plugin (the portfolio's Numbers page), switched on, as GET /api/plugins lists it. */
const STATS = {
  id: "stats",
  name: "Numbers",
  description:
    "Adds the portfolio's Numbers page, which counts your photos by gear, place and time.",
  icon: "chart-pie",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Tags plugin, switched on, as GET /api/plugins lists it. */
const TAGS = {
  id: "tags",
  name: "Tags",
  description:
    "The Tags pages, Small Tags and the LLM tag tools in the pipeline, and the Tags page on the portfolio.",
  icon: "tags",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Timeline plugin, switched on, as GET /api/plugins lists it. */
const TIMELINE = {
  id: "timeline",
  name: "Timeline",
  icon: "calendar-clock",
  description:
    "Adds the portfolio's Timeline, which lists your photos by month and day with a scrubber to jump through them.",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/** The Trips plugin (Trip Lines), switched on, as GET /api/plugins lists it. */
const TRIPS = {
  id: "trips",
  name: "Trips",
  description:
    "Marks each day's route on the map, names trips on the Timeline with the legs between their days, and writes their Trip pages.",
  icon: "route",
  enabled: true,
  switchedOn: true,
  requires: ["maps"],
};

/** The Lightroom Albums plugin, switched on, as GET /api/plugins lists it. */
const LIGHTROOM_ALBUMS = {
  id: "lightroom-albums",
  name: "Lightroom Albums",
  description:
    "Plans Lightroom albums by stage, with the next ones to work on shown on the Dashboard.",
  icon: "folder-tree",
  enabled: true,
  switchedOn: true,
  requires: [],
};

/**
 * How much data each plugin has, as GET /api/plugins/usage answers: a mix of plugins with data,
 * plugins that keep data but have none yet, and plugins that keep none of their own.
 */
const USAGE = [
  ["album-layouts", true, 3],
  ["albums", true, 42],
  ["analytics", false],
  ["appearance", true, 0],
  ["bio", true, 1],
  ["books", true, 0],
  ["camera-overrides", true, 4],
  ["captions", true, 4],
  ["changelog", false],
  ["color", false],
  ["compare", true, 0],
  ["face-pixelation", false],
  ["gear-photos", true, 0],
  ["genres", true, 9],
  ["graph", true, 0],
  ["grid", true, 0],
  ["hermes", false, 0, { settings: true }],
  ["instagram", true, 12],
  ["lenses", true, 2],
  ["lightroom-albums", false],
  ["likes", true, 6],
  ["localizations", true, 31],
  ["lucky", false],
  ["maps", false],
  ["metadata-groups", true, 0],
  ["photo-sets", true, 0],
  ["places", true, 120],
  ["post-to-instagram", false, 0, { settings: true, localFiles: 1 }],
  ["printing", false],
  ["quality-check", true, 0, { photos: 5 }],
  ["raw-vs-edited", true, 0],
  ["related-photos", true, 80],
  ["site-spotlight", true, 16],
  ["smart-albums", true, 0],
  ["stats", false],
  ["tags", true, 25],
  ["timeline", false],
  ["trips", true, 7],
].map(([id, keepsData, files = 0, more = {}]) => ({
  id,
  keepsData,
  files,
  photos: 0,
  settings: false,
  localFiles: 0,
  ...more,
}));

/** A plugin as PUT /api/plugins/<id> answers it once its switch is flipped to body's. */
function switched(plugin, body) {
  const on = Boolean(body?.enabled);
  return { ...plugin, enabled: on, switchedOn: on };
}

/** The sample answers for the plugins routes, keyed "METHOD /api/path". */
export function pluginsFixtures() {
  return {
    "GET /api/plugins": {
      plugins: [
        ALBUM_LAYOUTS,
        ALBUMS,
        ANALYTICS,
        APPEARANCE,
        BIO,
        BOOKS,
        CAMERA_OVERRIDES,
        CAPTIONS,
        CHANGELOG,
        COLOR,
        COMPARE,
        FACE_PIXELATION,
        GEAR_PHOTOS,
        GENRES,
        GRAPH,
        GRID,
        HERMES,
        INSTAGRAM,
        LENSES,
        LIGHTROOM_ALBUMS,
        LIKES,
        LOCALIZATIONS,
        LUCKY,
        MAPS,
        METADATA_GROUPS,
        PHOTO_SETS,
        PLACES,
        POST_TO_INSTAGRAM,
        PRINTING,
        QUALITY_CHECK,
        RAW_VS_EDITED,
        RELATED_PHOTOS,
        SITE_SPOTLIGHT,
        SMART_ALBUMS,
        STATS,
        TAGS,
        TIMELINE,
        TRIPS,
      ],
    },
    "GET /api/plugins/usage": { plugins: USAGE },
    "PUT /api/plugins/album-layouts": ({ body }) => switched(ALBUM_LAYOUTS, body),
    "PUT /api/plugins/albums": ({ body }) => switched(ALBUMS, body),
    "PUT /api/plugins/analytics": ({ body }) => switched(ANALYTICS, body),
    "PUT /api/plugins/appearance": ({ body }) => switched(APPEARANCE, body),
    "PUT /api/plugins/bio": ({ body }) => switched(BIO, body),
    "PUT /api/plugins/books": ({ body }) => switched(BOOKS, body),
    "PUT /api/plugins/camera-overrides": ({ body }) => switched(CAMERA_OVERRIDES, body),
    "PUT /api/plugins/captions": ({ body }) => switched(CAPTIONS, body),
    "PUT /api/plugins/changelog": ({ body }) => switched(CHANGELOG, body),
    "PUT /api/plugins/color": ({ body }) => switched(COLOR, body),
    "PUT /api/plugins/compare": ({ body }) => switched(COMPARE, body),
    "PUT /api/plugins/face-pixelation": ({ body }) => switched(FACE_PIXELATION, body),
    "PUT /api/plugins/graph": ({ body }) => switched(GRAPH, body),
    "PUT /api/plugins/grid": ({ body }) => switched(GRID, body),
    "PUT /api/plugins/hermes": ({ body }) => switched(HERMES, body),
    "PUT /api/plugins/instagram": ({ body }) => switched(INSTAGRAM, body),
    "PUT /api/plugins/post-to-instagram": ({ body }) => switched(POST_TO_INSTAGRAM, body),
    "PUT /api/plugins/lightroom-albums": ({ body }) => switched(LIGHTROOM_ALBUMS, body),
    "PUT /api/plugins/gear-photos": ({ body }) => switched(GEAR_PHOTOS, body),
    "PUT /api/plugins/genres": ({ body }) => switched(GENRES, body),
    "PUT /api/plugins/lenses": ({ body }) => switched(LENSES, body),
    "PUT /api/plugins/likes": ({ body }) => switched(LIKES, body),
    "PUT /api/plugins/localizations": ({ body }) => switched(LOCALIZATIONS, body),
    "PUT /api/plugins/lucky": ({ body }) => switched(LUCKY, body),
    "PUT /api/plugins/maps": ({ body }) => switched(MAPS, body),
    "PUT /api/plugins/metadata-groups": ({ body }) => switched(METADATA_GROUPS, body),
    "PUT /api/plugins/photo-sets": ({ body }) => switched(PHOTO_SETS, body),
    "PUT /api/plugins/places": ({ body }) => switched(PLACES, body),
    "PUT /api/plugins/printing": ({ body }) => switched(PRINTING, body),
    "PUT /api/plugins/quality-check": ({ body }) => switched(QUALITY_CHECK, body),
    "PUT /api/plugins/raw-vs-edited": ({ body }) => switched(RAW_VS_EDITED, body),
    "PUT /api/plugins/related-photos": ({ body }) => switched(RELATED_PHOTOS, body),
    "PUT /api/plugins/site-spotlight": ({ body }) => switched(SITE_SPOTLIGHT, body),
    "PUT /api/plugins/smart-albums": ({ body }) => switched(SMART_ALBUMS, body),
    "PUT /api/plugins/stats": ({ body }) => switched(STATS, body),
    "PUT /api/plugins/tags": ({ body }) => switched(TAGS, body),
    "PUT /api/plugins/timeline": ({ body }) => switched(TIMELINE, body),
    "PUT /api/plugins/trips": ({ body }) => switched(TRIPS, body),
  };
}
