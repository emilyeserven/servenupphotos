import { useMap } from "@vis.gl/react-maplibre";
import { ChevronDown, ListTree } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { type ShownArea, usePlaceArea } from "#utils/place-areas";
import { modifierKey } from "#utils/platform";
import {
  type LegendRow,
  MapLegendRows,
  shownRows,
} from "@servenup/portfolio/src/components/map-legend-rows";
import {
  AreaSymbol,
  GroupSymbol,
  NoImageSymbol,
  PhotoSymbol,
} from "@servenup/portfolio/src/components/map-legend-symbols";
import { splitGroups } from "@servenup/portfolio/src/utils/map-groups";
import type { MapLayerProps } from "@servenup/portfolio/src/utils/map-layer-extension";
import type { PlacedPhoto } from "@servenup/portfolio/src/utils/map-photos";
import { keptGroups, mapExtensions, mapLayers } from "@servenup/portfolio/src/utils/map-plugins";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { useIsDark } from "@servenup/shared/utils/map-theme";
import { cn } from "@servenup/shared/utils/utils";

/**
 * The key's rows for the photos' markers, with a row from each plugin in `drawnBy` (the plugins
 * whose kept groups are drawn) after the group's; a group whenever there are photos enough to make one.
 */
function pinRows(photos: PlacedPhoto[], drawnBy: Set<string>): LegendRow[] {
  return [
    [photos.some((photo) => photo.image !== null), <PhotoSymbol key="photo" />, "Photo"],
    [
      photos.length > 1,
      <GroupSymbol key="group" />,
      "Group of photos",
      <GroupHelp key="group-help" />,
    ],
    ...pluginRows(drawnBy),
    [
      photos.some((photo) => photo.image === null),
      <NoImageSymbol key="no-image" />,
      "Photo without an image yet",
    ],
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
 * The map's key, a panel in its bottom left corner: what its markers mean, a shaded place's area,
 * and what each plugin's map layer draws under them, such as Trips' lines. It lists only what the
 * map is drawing, and folds down to its **Key** button, which phones start with.
 */
export function MapLegend({
  area,
  ...props
}: MapLayerProps & {
  /** The place whose area is shaded, from the Places menu. */
  area: ShownArea;
}) {
  const [open, toggle] = useLegendOpen();
  const dark = useIsDark();
  const placeArea = usePlaceArea(area.id) !== undefined;
  const drawnBy = useMemo(() => pluginsDrawn(props.photos), [props.photos]);
  const pins = shownRows(pinRows(props.photos, drawnBy));
  const areaRows = shownRows([[placeArea, <AreaSymbol dark={dark} key="area" />, "Area"]]);
  const listed = new Set(areaRows.map(([, , label]) => label));
  const container = useMap().current?.getContainer();
  if (!container) return null;
  // Drawn into the map itself, like its zoom buttons, rather than under the title with the controls.
  return createPortal(
    <section
      aria-label="Map key"
      className="absolute bottom-4 left-4 z-10 rounded-md border bg-background/90 text-sm shadow-xs backdrop-blur-sm dark:border-input"
    >
      <LegendToggle open={open} onToggle={toggle} />
      {open && (
        <LegendList pins={pins}>
          {areaRows.length > 0 && <MapLegendRows rows={areaRows} />}
          {mapLayers.map(
            ({ plugin, Legend }) =>
              Legend && <Legend key={plugin} {...props} dark={dark} listed={listed} />,
          )}
        </LegendList>
      )}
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

/**
 * The key's groups: the pins, then the area and the plugins' rows (`children`), with a line
 * between groups; a note instead while there are no photos, so no pins.
 */
function LegendList({ pins, children }: { pins: LegendRow[]; children: ReactNode }) {
  if (pins.length === 0)
    return <EmptyNote className="px-3 pb-2.5">No photos on the map.</EmptyNote>;
  return (
    <div className="flex flex-col divide-y px-3 pb-1 dark:divide-input">
      <MapLegendRows rows={pins} />
      {children}
    </div>
  );
}
