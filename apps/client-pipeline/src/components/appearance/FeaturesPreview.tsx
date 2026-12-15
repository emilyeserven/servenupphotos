import { useQuery } from "@tanstack/react-query";
import { switchedOnViews } from "#components/appearance/FeaturesSettings";
import { QueryResult } from "#components/query-result";
import { pluginsQuery } from "#queries/plugins";
import type { SiteView } from "@servenup/shared/utils/site-views";
import { placeViews } from "@servenup/shared/utils/view-placement";

/** The site menu sketched with these views placed: the main ones as tiles, the rest as links. */
function MenuSketch({ views, mainViews }: { views: SiteView[]; mainViews: string[] | undefined }) {
  const { main, minor } = placeViews(views, mainViews);
  return (
    <div
      role="img"
      aria-label="Sketch of the portfolio's site menu"
      className="flex flex-col gap-4 rounded-lg border p-6"
    >
      <p className="text-muted-foreground text-xs">The portfolio's site menu</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {main.map((view) => (
          <span
            key={view.to}
            className="bg-muted flex aspect-[4/3] items-center justify-center rounded-lg text-sm font-medium"
          >
            {view.label}
          </span>
        ))}
      </div>
      <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {minor.map((view) => (
          <span key={view.to}>{view.label}</span>
        ))}
      </div>
    </div>
  );
}

/**
 * A sketch of the portfolio's site menu with the features placed as picked: the main features as
 * big tiles in their order and the secondary ones as small links under them.
 */
export function FeaturesPreview({ mainViews }: { mainViews: string[] | undefined }) {
  const plugins = useQuery(pluginsQuery);
  return (
    <QueryResult query={plugins} pendingLabel="Reading the plugins…">
      {(data) => <MenuSketch views={switchedOnViews(data)} mainViews={mainViews} />}
    </QueryResult>
  );
}
