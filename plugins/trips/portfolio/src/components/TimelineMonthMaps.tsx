import { format, parseISO } from "date-fns";
import { ChevronDown, Route } from "lucide-react";
import { type DaysSketch, useDaysSketches } from "#components/TimelineRouteSketch";
import { PluginLink } from "@servenup/portfolio/src/components/plugin-link";
import type { TimelineMonthProps } from "@servenup/portfolio/src/utils/timeline-extension";
import { SketchDrawing } from "@servenup/shared/components/sketch-drawing";
import { Button } from "@servenup/shared/components/ui/button";
import { isoDate } from "@servenup/shared/utils/dates";
import { fitView } from "@servenup/shared/utils/fit-view";
import type { Photo } from "@servenup/shared/utils/photos";
import { MONTH_SKETCH_SIZE } from "@servenup/shared/utils/route-sketch";
import { cn } from "@servenup/shared/utils/utils";

/** The days the photos were taken, as TRIPLINES.geo.json writes them, earliest first. */
function daysOf(photos: Photo[]): string[] {
  return [...new Set(photos.map((p) => isoDate(p.takenAt)))].toSorted();
}

/** The days' dates, such as "Oct 1" or "Oct 1–3". */
function daysText(days: string[]): string {
  const [first = "", last = first] = [days[0], days.at(-1)];
  const from = format(parseISO(first), "MMM d");
  return first === last ? from : `${from}–${format(parseISO(last), "d")}`;
}

/** The month's shown days' trip line maps, one for each place their lines are in; none without a trip line. */
function useMonthPlaces(monthPhotos: Photo[]): DaysSketch[] {
  return useDaysSketches(daysOf(monthPhotos), MONTH_SKETCH_SIZE);
}

/**
 * The **Trip lines** button at the right of a month's heading, which opens and closes its maps;
 * nothing for a month without a trip line.
 */
export function TripLinesButton({ monthPhotos, open, onToggle, id }: TimelineMonthProps) {
  if (useMonthPlaces(monthPhotos).length === 0) return null;
  return (
    <Button
      type="button"
      variant="outline"
      aria-expanded={open}
      aria-controls={id}
      onClick={onToggle}
      className="h-7 gap-1.5 px-2 text-xs has-[>svg]:px-2"
    >
      <Route className="size-3.5" aria-hidden />
      Trip lines
      <ChevronDown
        className={cn("size-3.5 transition-transform", !open && "-rotate-90")}
        aria-hidden
      />
    </Button>
  );
}

/**
 * A month's trip line maps under its heading, each place's lines drawn together in the Map's line
 * styles; nothing for a month without a trip line.
 */
export function MonthMaps({ monthPhotos, id }: TimelineMonthProps) {
  const places = useMonthPlaces(monthPhotos);
  if (places.length === 0) return null;
  return (
    <ul id={id} aria-label="This month's trip lines" className="flex flex-wrap gap-2">
      {places.map((place) => (
        <li key={place.days.join(" ")}>
          <PlaceMap place={place} />
        </li>
      ))}
    </ul>
  );
}

/** One place's small map, with its days, linking to the Map on those days zoomed to fit them. */
function PlaceMap({ place: { days, sketch } }: { place: DaysSketch }) {
  const dates = daysText(days);
  return (
    <PluginLink
      to="/map"
      search={{
        start: days[0],
        end: days.at(-1),
        ...fitView(sketch.bounds, window.innerWidth, window.innerHeight),
      }}
      aria-label={`Show the trip lines of ${dates} on the map`}
      className="group flex flex-col gap-1 rounded-md bg-muted/60 p-1.5 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
    >
      <SketchDrawing sketch={sketch} size={MONTH_SKETCH_SIZE} />
      <span className="px-0.5 text-xs text-muted-foreground tabular-nums group-hover:text-foreground">
        {dates}
      </span>
    </PluginLink>
  );
}
