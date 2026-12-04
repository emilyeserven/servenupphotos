// Sample answers for the routes in routes_plugins.go: the plugins compiled into the backend and
// their switches.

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
    "GET /api/plugins": { plugins: [LIGHTROOM_ALBUMS, POST_TO_INSTAGRAM, PRINTING] },
    "PUT /api/plugins/post-to-instagram": ({ body }) => ({
      ...POST_TO_INSTAGRAM,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/lightroom-albums": ({ body }) => ({
      ...LIGHTROOM_ALBUMS,
      enabled: Boolean(body?.enabled),
    }),
    "PUT /api/plugins/printing": ({ body }) => ({ ...PRINTING, enabled: Boolean(body?.enabled) }),
  };
}
