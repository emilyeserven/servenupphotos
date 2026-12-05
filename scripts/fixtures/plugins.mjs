// Sample answers for the routes in routes_plugins.go: the plugins compiled into the backend and
// their switches.

/** The Bio plugin, switched on, as GET /api/plugins lists it. */
const BIO = {
  id: "bio",
  name: "Bio",
  description:
    "Writes the bio the portfolio will show about you, with your self-portraits and photos in order.",
  enabled: true,
};

/** The Photo Books plugin, switched on, as GET /api/plugins lists it. */
const BOOKS = {
  id: "books",
  name: "Photo Books",
  description:
    "Lays out photo books page by page, with their covers, layouts and Places Index, saves them as a PDF for printing or Blurb, and shows the chosen ones on the portfolio's Books page.",
  enabled: true,
};

/** The Camera Overrides plugin, switched on, as GET /api/plugins lists it. */
const CAMERA_OVERRIDES = {
  id: "camera-overrides",
  name: "Camera Overrides",
  description:
    "Writes better names and values over what a camera's or a lens's EXIF says, such as a lens's real name for an adapted manual lens.",
  enabled: true,
};

/** The Compare plugin, switched on, as GET /api/plugins lists it. */
const COMPARE = {
  id: "compare",
  name: "Compare",
  description:
    "Weighs similar photos head-to-head in compare groups to pick which to post, finds near duplicates, and keeps the photos that didn't win off the portfolio.",
  enabled: true,
};

/** The Gear Photos plugin, switched on, as GET /api/plugins lists it. */
const GEAR_PHOTOS = {
  id: "gear-photos",
  name: "Gear Photos",
  description:
    "Gives your cameras and lenses their own pictures and a few words, shown in the Gear & settings info pane.",
  enabled: true,
};

/** The Graph plugin, switched on, as GET /api/plugins lists it. */
const GRAPH = {
  id: "graph",
  name: "Graph",
  description:
    "Adds the portfolio's Graph page, where visitors graph your photos' counts, and the Graph Presets page for its ready-made graphs.",
  enabled: true,
};

/** The Hermes plugin, switched on, as GET /api/plugins lists it. */
const HERMES = {
  id: "hermes",
  name: "Hermes",
  description:
    "Sends the pipeline's prompts to Hermes Agent and puts its answer in the answer box, with the model you pick.",
  enabled: true,
};

/** The Likes plugin, switched on, as GET /api/plugins lists it. */
const LIKES = {
  id: "likes",
  name: "Likes",
  description:
    "Lets visitors like photos on the portfolio and list them on My Likes, imports the lists they send, and finds the photos several of them liked.",
  enabled: true,
};

/** The Lucky plugin (the portfolio's Lucky page), switched on, as GET /api/plugins lists it. */
const LUCKY = {
  id: "lucky",
  name: "Lucky",
  description:
    "Adds the portfolio's Lucky page, which shows a few rows of photos picked at random.",
  enabled: true,
};

/** The Metadata Groups plugin, switched on, as GET /api/plugins lists it. */
const METADATA_GROUPS = {
  id: "metadata-groups",
  name: "Metadata Groups",
  description:
    "Names groups of the photos' cameras, lenses and settings, such as wide-angle focal lengths, for the portfolio's filters and Numbers page.",
  enabled: true,
};

/** The Photo Sets plugin, switched on, as GET /api/plugins lists it. */
const PHOTO_SETS = {
  id: "photo-sets",
  name: "Photo Sets",
  description:
    "Keeps a few photos together as one marker on the portfolio's map, however far in or out it's zoomed.",
  enabled: true,
};

/** The Post Directly to Instagram plugin, switched on, as GET /api/plugins lists it. */
const POST_TO_INSTAGRAM = {
  id: "post-to-instagram",
  name: "Post Directly to Instagram",
  description:
    "Queues planned posts and posts them to Instagram at their time, with the token saved here.",
  enabled: true,
};

/** The Printing plugin, switched on, as GET /api/plugins lists it. */
const PRINTING = {
  id: "printing",
  name: "Printing",
  description: "Checks how clear a photo prints at a size, and keeps a print queue from one album.",
  enabled: true,
};

/** The Raw vs Edited plugin, switched on, as GET /api/plugins lists it. */
const RAW_VS_EDITED = {
  id: "raw-vs-edited",
  name: "Raw vs Edited",
  description:
    "Keeps each photo's unedited original to compare with the edit, and shows the ones you pick on the portfolio's Raw vs Edited page.",
  enabled: true,
};

/** The Related Photos plugin, switched on, as GET /api/plugins lists it. */
const RELATED_PHOTOS = {
  id: "related-photos",
  name: "Related Photos",
  description:
    "Finds the photos like each one, or picks them by hand, for the portfolio's More like this drawer.",
  enabled: true,
};

/** The Stats plugin (the portfolio's Numbers page), switched on, as GET /api/plugins lists it. */
const STATS = {
  id: "stats",
  name: "Numbers",
  description:
    "Adds the portfolio's Numbers page, which counts your photos by gear, place and time.",
  enabled: true,
};

/** The Lightroom Albums plugin, switched on, as GET /api/plugins lists it. */
const LIGHTROOM_ALBUMS = {
  id: "lightroom-albums",
  name: "Lightroom Albums",
  description:
    "Plans Lightroom albums by stage, with the next ones to work on shown on the Dashboard.",
  enabled: true,
};

/** The sample answers for the plugins routes, keyed "METHOD /api/path". */
export function pluginsFixtures() {
  return {
    "GET /api/plugins": {
      plugins: [
        BIO,
        BOOKS,
        CAMERA_OVERRIDES,
        COMPARE,
        GEAR_PHOTOS,
        GRAPH,
        HERMES,
        LIGHTROOM_ALBUMS,
        LIKES,
        LUCKY,
        METADATA_GROUPS,
        PHOTO_SETS,
        POST_TO_INSTAGRAM,
        PRINTING,
        RAW_VS_EDITED,
        RELATED_PHOTOS,
        STATS,
      ],
    },
    "PUT /api/plugins/bio": ({ body }) => ({ ...BIO, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/books": ({ body }) => ({ ...BOOKS, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/camera-overrides": ({ body }) => ({
      ...CAMERA_OVERRIDES,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/compare": ({ body }) => ({ ...COMPARE, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/graph": ({ body }) => ({ ...GRAPH, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/hermes": ({ body }) => ({ ...HERMES, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/post-to-instagram": ({ body }) => ({
      ...POST_TO_INSTAGRAM,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/lightroom-albums": ({ body }) => ({
      ...LIGHTROOM_ALBUMS,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/gear-photos": ({ body }) => ({
      ...GEAR_PHOTOS,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/likes": ({ body }) => ({ ...LIKES, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/lucky": ({ body }) => ({ ...LUCKY, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/metadata-groups": ({ body }) => ({
      ...METADATA_GROUPS,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/photo-sets": ({ body }) => ({
      ...PHOTO_SETS,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/printing": ({ body }) => ({ ...PRINTING, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/raw-vs-edited": ({ body }) => ({
      ...RAW_VS_EDITED,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/related-photos": ({ body }) => ({
      ...RELATED_PHOTOS,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/stats": ({ body }) => ({ ...STATS, enabled: Boolean(body?.enabled) }),
  };
}
