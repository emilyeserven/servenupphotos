import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import {
  type SiteView,
  makeMain,
  makeSecondary,
  moveMain,
} from "@servenup/appearance-shared/src/utils/site-views";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { placeViews } from "@servenup/shared/utils/view-placement";

interface FeaturePlacementProps {
  /** The views to place: those of the switched-on plugins. */
  views: SiteView[];
  /** The pages picked as main features, in order; undefined while each plugin decides its own. */
  mainViews: string[] | undefined;
  /** Called with the new picked list after a button changes it. */
  onChange: (mainViews: string[]) => void;
}

/** One main feature, with the buttons that move it earlier or later and make it secondary. */
function MainRow({
  view,
  place,
  last,
  ...props
}: FeaturePlacementProps & { view: SiteView; place: number; last: boolean }) {
  const move = (by: -1 | 1) => props.onChange(moveMain(props.views, props.mainViews, view.to, by));
  return (
    <li className="flex items-center gap-2 rounded-md border px-3 py-2">
      <span className="text-muted-foreground w-4 text-xs tabular-nums">{place + 1}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{view.label}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Move ${view.label} earlier`}
        disabled={place === 0}
        onClick={() => move(-1)}
      >
        <ArrowUpIcon />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Move ${view.label} later`}
        disabled={last}
        onClick={() => move(1)}
      >
        <ArrowDownIcon />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Make ${view.label} a secondary feature`}
        onClick={() => props.onChange(makeSecondary(props.views, props.mainViews, view.to))}
      >
        Make secondary
      </Button>
    </li>
  );
}

/**
 * The portfolio's views in two lists: the main features in their order, each with buttons to move
 * it or make it secondary, and the secondary features, each with a button to make it main.
 */
export function FeaturePlacement(props: FeaturePlacementProps) {
  const { views, mainViews, onChange } = props;
  const { main, minor } = placeViews(views, mainViews);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="flex flex-col gap-2">
        <SectionTitle>Main features</SectionTitle>
        {main.length === 0 ? (
          <EmptyNote>
            No main features yet. The homepage shows the secondary features as its tiles until one
            is made main.
          </EmptyNote>
        ) : (
          <ol className="flex flex-col gap-1.5">
            {main.map((view, place) => (
              <MainRow
                key={view.to}
                {...props}
                view={view}
                place={place}
                last={place === main.length - 1}
              />
            ))}
          </ol>
        )}
      </section>
      <section className="flex flex-col gap-2">
        <SectionTitle>Secondary features</SectionTitle>
        {minor.length === 0 ? (
          <EmptyNote>No secondary features: every feature is a main one.</EmptyNote>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {minor.map((view) => (
              <li key={view.to} className="flex items-center gap-2 rounded-md border px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{view.label}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Make ${view.label} a main feature`}
                  onClick={() => onChange(makeMain(views, mainViews, view.to))}
                >
                  Make main
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
