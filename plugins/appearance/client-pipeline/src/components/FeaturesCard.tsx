import { useQuery } from "@tanstack/react-query";
import { FeaturePlacement } from "#components/FeaturePlacement";
import { viewsOf } from "@servenup/appearance-shared/src/utils/site-views";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { pluginsQuery } from "@servenup/client-pipeline/src/queries/plugins";

/**
 * The Features card of Settings → Appearance: which of the portfolio's views are main features,
 * shown as big tiles in the site menu and on the homepage, and in what order. Only the views of
 * switched-on plugins are listed.
 */
export function FeaturesCard({
  mainViews,
  onChange,
}: {
  /** The pages picked as main features, in order; undefined while each plugin decides its own. */
  mainViews: string[] | undefined;
  /** Called with the new picked list, or undefined to hand the choice back to the plugins. */
  onChange: (mainViews: string[] | undefined) => void;
}) {
  const plugins = useQuery(pluginsQuery);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Features</CardTitle>
        <CardDescription>
          Main features are the big tiles in the portfolio's site menu and on its homepage, in this
          order. Secondary features are the small links under them. A feature shows on the portfolio
          only once it has something to show.
        </CardDescription>
        {mainViews && (
          <CardAction>
            <Button type="button" variant="outline" onClick={() => onChange(undefined)}>
              Back to the usual features
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <QueryResult query={plugins} pendingLabel="Reading the plugins…">
          {(data) => (
            <FeaturePlacement
              views={viewsOf(data.plugins.filter((p) => p.enabled).map((p) => p.id))}
              mainViews={mainViews}
              onChange={onChange}
            />
          )}
        </QueryResult>
      </CardContent>
    </Card>
  );
}
