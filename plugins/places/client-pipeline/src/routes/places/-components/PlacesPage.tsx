import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { PlaceEditor } from "#routes/places/-components/PlaceEditor";
import { type AddedRegionKind, RegionAdder } from "#routes/places/-components/RegionAdder";
import { RegionEditor } from "#routes/places/-components/RegionEditor";
import { RegionList, type RegionListData } from "#routes/places/-components/RegionList";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import {
  type PlacesResponse,
  placesQuery,
  readEntries,
} from "@servenup/client-pipeline/src/queries/places";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { locationNames } from "@servenup/client-pipeline/src/utils/location-names";
import { cityRows, countryRows, stateRows } from "@servenup/client-pipeline/src/utils/place-cities";
import {
  placePhotoCounts,
  shownPhotos,
  unmappedPlacePhotos,
} from "@servenup/client-pipeline/src/utils/place-seeds";
import { placeKeyForEdit } from "@servenup/client-pipeline/src/utils/quick-edit";
import {
  type RegionKind,
  type RegionNode,
  regionNodes,
} from "@servenup/client-pipeline/src/utils/region-tree";
import { type Localization, localizationId } from "@servenup/shared/utils/place-entries";

/** The Places page: every country, city and place as one list, and a panel beside it to edit one. */
export function PlacesPage() {
  return (
    <Page
      wide
      title="Places"
      description="Where photos were taken: countries, the cities in them, and places more exact than a city, such as Gyeongbokgung Palace. Each place is its own JSON file, combined into PLACES.json, and photos list them by ID with how they relate to them."
    >
      <GitHubGate>{(folder) => <PlacesLayout folder={folder} />}</GitHubGate>
    </Page>
  );
}

const route = getRouteApi("/places/");

function PlacesLayout({ folder }: { folder: string }) {
  const read = useQuery(placesQuery);
  // Quick Edit's `?edit=city/seoul` opens that row; a new one starts the panes afresh.
  const { edit } = route.useSearch();
  return (
    <QueryResult query={read} pendingLabel="Reading places…">
      {(data) => <PlacesPanes key={edit} folder={folder} data={data} quickEdit={edit} />}
    </QueryResult>
  );
}

/** The localization ID of a country, city or place node. */
function nodeLocalizationId(node: RegionNode): string {
  return localizationId(node.kind, node.name, node.place?.id);
}

/** Everything the list and the edit panel show, from the place files and the photos. */
export function useRegionList(data: PlacesResponse): RegionListData {
  const photos = shownPhotos(useCombinedData().data);
  const places = readEntries(data.places);
  const savedLocalizations = readEntries(data.localizations);
  const names = locationNames(savedLocalizations);
  const nodes = regionNodes({
    countries: countryRows(photos, places, names, savedLocalizations),
    states: stateRows(photos, places, names, savedLocalizations),
    cities: cityRows(photos, places, names, savedLocalizations),
    places,
    placePhotos: placePhotoCounts(photos),
    names,
  });
  const byId = new Map(savedLocalizations.map((l) => [l.id, l]));
  const localizations = new Map<string, Localization>();
  for (const node of nodes) {
    const saved = byId.get(nodeLocalizationId(node));
    if (saved) localizations.set(node.key, saved);
  }
  const unmapped = unmappedPlacePhotos(photos, places);
  return { data, places, nodes, localizations, unmapped, photos, names };
}

/** The list on the left and the edit panel on the right; on a phone the panel comes first. */
function PlacesPanes({
  folder,
  data,
  quickEdit,
}: {
  folder: string;
  data: PlacesResponse;
  /** The row Quick Edit opens, such as `city/seoul`. */
  quickEdit?: string;
}) {
  const list = useRegionList(data);
  const panel = useRef<HTMLDivElement>(null);
  // The key of the row being edited, or "" for a new place, or `new:<kind>` for a new city, state
  // or country. Bumped starts the panel afresh.
  const [editing, setEditing] = useState(() => ({
    key: placeKeyForEdit(list.nodes, quickEdit),
    count: 0,
  }));
  const edit = (key: string) => {
    setEditing((e) => ({ key, count: e.count + 1 }));
    panel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const node = list.nodes.find((n) => n.key === editing.key);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div ref={panel} className="scroll-mt-6 lg:sticky lg:top-6 lg:order-last">
        <EditPanel
          key={`${editing.key}-${editing.count}`}
          folder={folder}
          list={list}
          node={node}
          adding={addingKind(editing.key)}
          onDone={() => edit("")}
          onAdded={edit}
        />
      </div>
      <RegionList
        list={list}
        selected={node?.key ?? ""}
        onSelect={(n) => edit(n.key)}
        onNew={(kind) => edit(newKey(kind))}
      />
    </div>
  );
}

/** The panel's key for a new row of the kind: "" for a place, else `new:<kind>`. */
function newKey(kind: RegionKind): string {
  return kind === "place" ? "" : `new:${kind}`;
}

/** The country, state or city a `new:<kind>` key adds, or undefined for any other key. */
function addingKind(key: string): AddedRegionKind | undefined {
  const kind = key.startsWith("new:") ? key.slice(4) : "";
  return ["country", "state", "city"].includes(kind) ? (kind as AddedRegionKind) : undefined;
}

interface EditPanelProps {
  folder: string;
  list: RegionListData;
  /** The row being edited, or undefined for a new one. */
  node: RegionNode | undefined;
  /** The kind of row being added when it's a city, state or country; undefined for a new place. */
  adding: AddedRegionKind | undefined;
  onDone: () => void;
  /** Called with a new city's, state's or country's key once it's saved, to edit it. */
  onAdded: (key: string) => void;
}

/** A place's form, a city's or country's localization, or a form for a new one. */
function EditPanel({ folder, list, node, adding, onDone, onAdded }: EditPanelProps) {
  if (!node)
    return (
      <NewPanel folder={folder} list={list} adding={adding} onDone={onDone} onAdded={onAdded} />
    );
  const saved = list.localizations.get(node.key);
  if (!node.place) return <RegionEditor node={node} saved={saved} list={list} />;
  return (
    <PlaceEditor
      folder={folder}
      place={node.place}
      places={list.places}
      localization={saved}
      onDone={onDone}
    />
  );
}

/** The form for a new city, state or country, or else for a new place. */
function NewPanel({ folder, list, adding, onDone, onAdded }: Omit<EditPanelProps, "node">) {
  if (adding) return <RegionAdder kind={adding} folder={folder} list={list} onAdded={onAdded} />;
  return <PlaceEditor folder={folder} place={null} places={list.places} onDone={onDone} />;
}
