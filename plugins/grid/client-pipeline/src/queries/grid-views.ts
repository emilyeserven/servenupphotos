import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { put, requestJson } from "@servenup/client-pipeline/src/queries/request";

/** One of the portfolio Grid's views, by the `?view=` it's kept as. */
export type GridViewId = "square" | "natural" | "table";

/** Whether the portfolio Grid offers one of its views. */
export interface GridViewSwitch {
  /** The view: Square tiles, Natural tiles or the Table. */
  id: GridViewId;
  /** Whether the Grid offers it; a view with no saved switch is on. */
  enabled: boolean;
}

/** The answer of GET /api/grid/views: each Grid view's switch, as the next Commit will have it. */
interface GridViewsResponse {
  /** Square, Natural and Table, in the Grid's order. */
  views: GridViewSwitch[];
}

/** Whether each of the portfolio Grid's views is offered, as the next Commit will have it. */
export const gridViewsQuery = queryOptions({
  queryKey: ["grid-views"],
  queryFn: () => requestJson<GridViewsResponse>("/api/grid/views"),
});

/** Turns one of the portfolio Grid's views on or off, as a change waiting for Commit (`grid-views/<id>.json`). */
export const switchGridViewMutation = mutationOptions({
  meta: { saves: true },
  mutationFn: ({ id, enabled }: GridViewSwitch) =>
    put<unknown>(`/api/grid/views/${encodeURIComponent(id)}`, { enabled }),
});
