import { useMap } from "@vis.gl/react-maplibre";
import { ChevronDown, ListTree } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { LegendHelp } from "#components/MapLegendHelp";
import { type ShownArea, usePlaceArea } from "#utils/place-areas";
import { modifierKey } from "#utils/platform";
import {
  AreaSymbol,
  GroupSymbol,
  DriveSymbol,
  FerrySymbol,
  FlightSymbol,
  HopSymbol,
  NoImageSymbol,
  PhotoSymbol,
  RideSymbol,
  WalkSymbol,
} from "@servenup/portfolio/src/components/map-legend-symbols";
import type { MapDisplay } from "@servenup/portfolio/src/utils/map-display";
import { splitGroups } from "@servenup/portfolio/src/utils/map-groups";
import { type LegendItems, legendItems } from "@servenup/portfolio/src/utils/map-legend";
import type { PlacedPhoto } from "@servenup/portfolio/src/utils/map-photos";
import { keptGroups, mapExtensions } from "@servenup/portfolio/src/utils/map-plugins";
import { useShownTripLines } from "@servenup/portfolio/src/utils/trip-lines-map";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { useIsDark } from "@servenup/shared/utils/map-theme";
import { cn } from "@servenup/shared/utils/utils";

/** One row of the key: whether it's listed, its sample, what it means, and more help behind a (?). */
type LegendRow = [shown: boolean, symbol: ReactNode, label: string, help?: ReactNode];

/**
 * The key's rows for the photos' markers, with a row from each plugin in `drawnBy` (the plugins
 * whose kept groups are drawn) after the group's.
 */
function pinRows(items: LegendItems, drawnBy: Set<string>): LegendRow[] {
  return [
    [items.photo, <PhotoSymbol key="photo" />, "Photo"],
    [items.group, <GroupSymbol key="group" />, "Group of photos", <GroupHelp key="group-help" />],
    ...pluginRows(drawnBy),
    [items.noImage, <NoImageSymbol key="no-image" />, "Photo without an image yet"],
  ];
}

/** Each switched-on plugin's row for its kept groups, shown while `drawnBy` has the plugin. */
function pluginRows(drawnBy: Set<string>): LegendRow[] {
  return mapExtensions.map(({ plugin, legend: { label, Symbol, Help } }) => [
    drawnBy.has(plugin),
    <Symbol key={plugin} />,
    label,
    Help && <Help key={`${plugin}-help`} />,
  ]);
}

/** The IDs of the plugins with a kept group drawn among the photos. */
function pluginsDrawn(photos: PlacedPhoto[]): Set<string> {
  return new Set(splitGroups(photos, keptGroups).groups.map((group) => group.plugin));
}

/** What clicking a group does, with and without ⌘ (Ctrl off Apple devices) held. */
function GroupHelp() {
  return (
    <>
      <p>Click a group to zoom in until its photos split apart.</p>
      <p>
        Hold <kbd className="font-sans font-semibold">{modifierKey()}</kbd> while clicking to see
        its photos in a grid instead.
      </p>
    </>
  );
}

/** The key's rows for the trip lines and areas under the markers. */
function lineRows(items: LegendItems, dark: boolean): LegendRow[] {
  return [
    [items.walk, <WalkSymbol dark={dark} key="walk" />, "Walk"],
    [
      items.rides.length > 0,
      <RideSymbol colors={items.rides} dark={dark} key="ride" />,
      "Bus, subway or train",
    ],
    [items.drive, <DriveSymbol dark={dark} key="drive" />, "Drive"],
    [items.ferry, <FerrySymbol dark={dark} key="ferry" />, "Ferry"],
    [items.flight, <FlightSymbol dark={dark} key="flight" />, "Flight"],
    [items.hop, <HopSymbol dark={dark} key="hop" />, "Other trip"],
    [items.area, <AreaSymbol dark={dark} key="area" />, "Area"],
  ];
}

/** Only the rows of what's on the map. */
function shownRows(rows: LegendRow[]): LegendRow[] {
  return rows.filter(([shown]) => shown);
}

const STORAGE_KEY = "servenup-map-legend-open";

/** Whether the key was left open in this browser; open on wider screens the first time. */
function readOpen(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? window.matchMedia("(min-width: 768px)").matches : stored === "true";
  } catch {
    // Storage can be blocked (private mode, disabled cookies).
    return false;
  }
}

/** Whether the key is open, and a function to open or close it, remembered in this browser. */
function useLegendOpen(): [boolean, () => void] {
  const [open, setOpen] = useState(readOpen);
  function toggle() {
    try {
      localStorage.setItem(STORAGE_KEY, String(!open));
    } catch {
      // Ignore; it still opens or closes for this visit.
    }
    setOpen(!open);
  }
  return [open, toggle];
}

/**
 * The map's key, a panel in its bottom left corner: what its markers mean, and the trip lines,
 * areas it draws under them. It lists only what the map is drawing, and folds
 * down to its **Key** button, which phones start with.
 */
export function MapLegend({
  photos,
  display,
  area,
}: {
  /** The photos the map draws, whose days' trip lines it draws under them. */
  photos: PlacedPhoto[];
  display: MapDisplay;
  /** The place whose area is shaded, from the Places menu. */
  area: ShownArea;
}) {
  const [open, toggle] = useLegendOpen();
  const dark = useIsDark();
  const trips = useShownTripLines(photos, display.tripLines, display.hiddenTrips);
  const placeArea = usePlaceArea(area.id) !== undefined;
  const drawnBy = useMemo(() => pluginsDrawn(photos), [photos]);
  const items = legendItems(photos, trips, placeArea);
  const groups = [shownRows(pinRows(items, drawnBy)), shownRows(lineRows(items, dark))];
  const container = useMap().current?.getContainer();
  if (!container) return null;
  // Drawn into the map itself, like its zoom buttons, rather than under the title with the controls.
  return createPortal(
    <section
      aria-label="Map key"
      className="absolute bottom-4 left-4 z-10 rounded-md border bg-background/90 text-sm shadow-xs backdrop-blur-sm dark:border-input"
    >
      <LegendToggle open={open} onToggle={toggle} />
      {open && <LegendList groups={groups} />}
    </section>,
    container,
  );
}

function LegendToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ListTree className="size-4 text-muted-foreground" aria-hidden />
      Key
      <ChevronDown
        className={cn(
          "ml-auto size-4 text-muted-foreground transition-transform",
          open && "rotate-180",
        )}
        aria-hidden
      />
    </button>
  );
}

/** The key's rows: the pins, then the lines, with a line between them when there are both. */
function LegendList({ groups }: { groups: LegendRow[][] }) {
  const listed = groups.filter((rows) => rows.length > 0);
  if (listed.length === 0)
    return <EmptyNote className="px-3 pb-2.5">No photos on the map.</EmptyNote>;
  return (
    <div className="flex flex-col divide-y px-3 pb-1 dark:divide-input">
      {listed.map((rows) => (
        <LegendRows key={rows[0]![2]} rows={rows} />
      ))}
    </div>
  );
}

function LegendRows({ rows }: { rows: LegendRow[] }) {
  return (
    <ul className="flex flex-col gap-1 py-1.5">
      {rows.map(([, symbol, label, help]) => (
        <li key={label} className="flex items-center gap-2.5">
          {symbol}
          <span>{label}</span>
          {help && <LegendHelp label={label}>{help}</LegendHelp>}
        </li>
      ))}
    </ul>
  );
}
