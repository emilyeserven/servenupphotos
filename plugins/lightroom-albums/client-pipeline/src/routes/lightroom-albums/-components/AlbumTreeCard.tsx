import { useState } from "react";
import { AddAlbumButton } from "#routes/lightroom-albums/-components/AddAlbumButton";
import { AlbumBoard } from "#routes/lightroom-albums/-components/AlbumBoard";
import { AlbumTree, FolderButtons } from "#routes/lightroom-albums/-components/AlbumTree";
import { filterTree, matchesSearch } from "#routes/lightroom-albums/-utils/lightroom-filter";
import { type LightroomView, useLightroomAlbumsStore } from "#stores/lightroom-albums";
import {
  LIGHTROOM_STAGES,
  type LightroomAlbum,
  type LightroomAlbumsFile,
  type LightroomStage,
  allAlbums,
} from "#utils/lightroom-albums";
import { SearchBox } from "@servenup/client-pipeline/src/components/search-box";
import { Segmented } from "@servenup/client-pipeline/src/components/segmented";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

/** Which albums the tree shows: every album, the ones without a stage, or the ones at one stage. */
type StageFilter = "all" | "none" | LightroomStage;

function matches(album: LightroomAlbum, filter: StageFilter): boolean {
  if (filter === "all") return true;
  return filter === "none" ? album.stage === null : album.stage === filter;
}

/** The Albums card: the albums as Lightroom's folder tree or as a board with a lane per stage, each with its stage and notes. */
export function AlbumTreeCard() {
  const file = useLightroomAlbumsStore((state) => state.file);
  const albums = file ? allAlbums(file.items) : [];
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <CardTitle>Albums</CardTitle>
          <CardDescription>{summary(file, albums)}</CardDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          <AddAlbumButton />
          {file && <ViewSwitch />}
        </div>
      </CardHeader>
      {file && (
        <CardContent>
          <AlbumsView file={file} albums={albums} />
        </CardContent>
      )}
    </Card>
  );
}

/** How many albums there are, how many are offline, and when the list last changed. */
function summary(file: LightroomAlbumsFile | null, albums: LightroomAlbum[]) {
  if (!file) return "Nothing yet. Import your albums from Lightroom, or add them by hand.";
  const offline = albums.filter((album) => album.offline).length;
  return `${count(albums.length, "album")}, ${offline} offline, last changed ${new Date(file.updatedAt).toLocaleString()}.`;
}

const VIEWS: { value: LightroomView; label: string }[] = [
  { value: "tree", label: "Tree" },
  { value: "board", label: "Board" },
];

/** Switches the Albums card between the tree and the board, remembered in the browser. */
function ViewSwitch() {
  const view = useLightroomAlbumsStore((state) => state.view);
  const setView = useLightroomAlbumsStore((state) => state.setView);
  return <Segmented label="Show the albums as" options={VIEWS} value={view} onChange={setView} />;
}

/** The search box over the albums, then the chosen view of the albums that match it. */
function AlbumsView({ file, albums }: { file: LightroomAlbumsFile; albums: LightroomAlbum[] }) {
  const [search, setSearch] = useState("");
  const found = albums.filter((album) => matchesSearch(album, search));
  return (
    <div className="flex flex-col gap-4">
      <SearchBox value={search} onChange={setSearch} label="Search albums, folders and notes" />
      {found.length === 0 && search.trim() ? (
        <EmptyNote>No albums match “{search.trim()}”.</EmptyNote>
      ) : (
        <ChosenView file={file} albums={found} search={search} />
      )}
    </div>
  );
}

interface ViewProps {
  file: LightroomAlbumsFile;
  /** The albums that match the search. */
  albums: LightroomAlbum[];
  search: string;
}

/** The tree or the board, whichever is chosen. */
function ChosenView(props: ViewProps) {
  const view = useLightroomAlbumsStore((state) => state.view);
  return view === "board" ? <AlbumBoard albums={props.albums} /> : <TreeView {...props} />;
}

/**
 * The folder tree, with the stage buttons above it that show only the albums at one stage. While searching,
 * every folder with a match shows open.
 */
function TreeView({ file, albums, search }: ViewProps) {
  const [filter, setFilter] = useState<StageFilter>("all");
  const shown = filterTree(
    file.items,
    (album) => matchesSearch(album, search) && matches(album, filter),
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <StageChips albums={albums} filter={filter} onFilter={setFilter} />
        <FolderButtons items={file.items} />
      </div>
      <AlbumTree items={shown} openAll={search.trim() !== ""} />
    </div>
  );
}

interface StageChipsProps {
  albums: LightroomAlbum[];
  filter: StageFilter;
  onFilter: (filter: StageFilter) => void;
}

/** A button for every stage with how many albums are at it, which shows only those albums. */
function StageChips({ albums, filter, onFilter }: StageChipsProps) {
  const chips: { value: StageFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "none", label: "No stage" },
    ...LIGHTROOM_STAGES.map((stage) => ({ value: stage, label: stage })),
  ];
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Show albums at a stage">
      {chips.map((chip) => (
        <button
          key={chip.value}
          type="button"
          aria-pressed={filter === chip.value}
          onClick={() => onFilter(chip.value)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs",
            filter === chip.value ? "bg-primary text-primary-foreground" : "hover:bg-muted",
          )}
        >
          {chip.label} · {albums.filter((album) => matches(album, chip.value)).length}
        </button>
      ))}
    </div>
  );
}
