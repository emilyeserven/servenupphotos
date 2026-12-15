import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type GridViewId,
  type GridViewSwitch,
  gridViewsQuery,
  switchGridViewMutation,
} from "#queries/grid-views";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";

/** Each Grid view's name and what it shows, as the card lists it. */
const VIEW_TEXT: Record<GridViewId, { name: string; description: string }> = {
  square: { name: "Square", description: "Square tiles, the Grid's usual view." },
  natural: {
    name: "Natural",
    description: "Each photo at its own aspect ratio, in justified rows.",
  },
  table: { name: "Table", description: "A sortable table of the photos and their details." },
};

/** One view's checkbox, saved as soon as it's ticked, showing where it's going while it saves. */
function GridViewRow({ view }: { view: GridViewSwitch }) {
  const queryClient = useQueryClient();
  const flip = useMutation({
    ...switchGridViewMutation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: gridViewsQuery.queryKey }),
  });
  const shown = flip.variables && flip.isPending ? flip.variables.enabled : view.enabled;
  const id = `grid-view-${view.id}`;
  const { name, description } = VIEW_TEXT[view.id];
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="checkbox"
          className="accent-primary size-4 cursor-pointer"
          checked={shown}
          aria-describedby={`${id}-help`}
          onChange={(event) => flip.mutate({ id: view.id, enabled: event.target.checked })}
        />
        <label htmlFor={id} className="cursor-pointer text-sm font-medium">
          {name}
        </label>
      </div>
      <p id={`${id}-help`} className="text-muted-foreground pl-6 text-sm">
        {description}
      </p>
      {flip.isError && <ErrorNote error={flip.error} />}
    </li>
  );
}

/**
 * The Grid plugin's page in Settings, the Grid views card: a checkbox for each of the portfolio Grid's views, saved as a change
 * waiting for Commit, so the portfolio's next build offers only the ones ticked
 * (`plugins/grid/docs/grid.md#switching-views-off`).
 */
export function GridViewsCard() {
  const views = useQuery(gridViewsQuery);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Grid views</CardTitle>
        <CardDescription>
          The views the portfolio's Grid offers at its top right. Unticking one hides its button
          once the change is committed. With none ticked, the Grid still shows Square tiles.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <QueryResult query={views} pendingLabel="Reading the Grid views…">
          {(data) => (
            <ul className="flex flex-col gap-3">
              {data.views.map((view) => (
                <GridViewRow key={view.id} view={view} />
              ))}
            </ul>
          )}
        </QueryResult>
      </CardContent>
    </Card>
  );
}
