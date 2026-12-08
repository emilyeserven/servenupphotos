import { useQuery } from "@tanstack/react-query";
import { FeaturePlacement } from "#components/appearance/FeaturePlacement";
import { QueryResult } from "#components/query-result";
import { Button } from "#components/ui/button";
import { pluginsQuery } from "#queries/plugins";
import type { PluginsResponse } from "#queries/plugins";
import { type SiteView, viewsOf } from "@servenup/shared/utils/site-views";

/** The portfolio's views to place: those of the switched-on plugins. */
export function switchedOnViews(data: PluginsResponse): SiteView[] {
  return viewsOf(data.plugins.filter((p) => p.enabled).map((p) => p.id));
}

/**
 * The Features settings of Portfolio Appearance: which of the portfolio's views are main features,
 * shown as big tiles in the site menu and on the homepage, and in what order. Only the views of
 * switched-on plugins are listed.
 */
export function FeaturesSettings({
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
    <div className="flex flex-col items-start gap-4">
      {mainViews && (
        <Button type="button" variant="outline" onClick={() => onChange(undefined)}>
          Back to the usual features
        </Button>
      )}
      <QueryResult query={plugins} pendingLabel="Reading the plugins…">
        {(data) => (
          <FeaturePlacement
            views={switchedOnViews(data)}
            mainViews={mainViews}
            onChange={onChange}
          />
        )}
      </QueryResult>
    </div>
  );
}
