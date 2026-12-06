// Sample answers for the routes in routes_gridviews.go.
import { FOLDER, pendingSave } from "./shared.mjs";

/** Every Grid view on, as GET /api/grid-views lists them with no switch saved. */
const VIEWS = ["square", "natural", "table"].map((id) => ({ id, enabled: true }));

/** What saving one Grid view's switch answers. */
function saved(id, body) {
  return {
    ...pendingSave(),
    path: `${FOLDER}/grid-views/${id}.json`,
    data: { id, enabled: body.enabled },
    before: null,
    changed: true,
  };
}

/** The sample answers for the Grid views routes, keyed "METHOD /api/path". */
export function gridviewsFixtures() {
  return {
    "GET /api/grid-views": { views: VIEWS },
    "PUT /api/grid-views/square": ({ body }) => saved("square", body),
    "PUT /api/grid-views/natural": ({ body }) => saved("natural", body),
    "PUT /api/grid-views/table": ({ body }) => saved("table", body),
  };
}
