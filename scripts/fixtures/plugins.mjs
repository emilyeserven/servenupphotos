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
    "Imports the photos people liked on the portfolio's My Likes page, and finds the ones several of them liked.",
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
        GRAPH,
        HERMES,
        LIGHTROOM_ALBUMS,
        LIKES,
        PHOTO_SETS,
        POST_TO_INSTAGRAM,
        PRINTING,
      ],
    },
    "PUT /api/plugins/bio": ({ body }) => ({ ...BIO, enabled: Boolean(body?.enabled) }),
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
    "PUT /api/plugins/likes": ({ body }) => ({ ...LIKES, enabled: Boolean(body?.enabled) }),
    "PUT /api/plugins/photo-sets": ({ body }) => ({
      ...PHOTO_SETS,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/printing": ({ body }) => ({ ...PRINTING, enabled: Boolean(body?.enabled) }),
  };
}
