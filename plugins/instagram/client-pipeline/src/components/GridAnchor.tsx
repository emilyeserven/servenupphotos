import { AnchorIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useInstagramFiles, useSaveInstagramPhotos } from "#hooks/use-instagram-files";
import {
  ANCHOR_ROW,
  type AnchorPlace,
  anchorPlaces,
  badgeLabel,
  definitiveAnchor,
  nameHolder,
  readAnchorFields,
} from "#utils/grid-anchors";
import type { CalendarPhoto } from "#utils/instagram-files";
import { changedFiles, fileOf } from "#utils/instagram-files";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";
import { cn } from "@servenup/client-pipeline/src/utils/utils";

interface GroupStyle {
  ring: string;
  badge: string;
}

/** The outline and badge colors rows take by turns along the calendar: dark blue, then light blue. */
const GROUP_STYLES: [GroupStyle, GroupStyle] = [
  { ring: "ring-blue-800", badge: "bg-blue-800 text-white" },
  { ring: "ring-sky-300", badge: "bg-sky-300 text-sky-950" },
];

function groupStyle(group: number): GroupStyle {
  return GROUP_STYLES[group % 2] ?? GROUP_STYLES[0];
}

/**
 * The one Grid Anchor on the calendar and every photo's row worked out from it, from the Instagram
 * files with the changes not committed yet; and changes to them, saved in those files as changes
 * waiting for **Commit**. byDay is each calendar day's photo, or the stand-in path of its Not
 * Stored post.
 */
export function useGridAnchors(photos: CalendarPhoto[], byDay: Map<string, { path: string }>) {
  const { current } = useInstagramFiles();
  const { save } = useSaveInstagramPhotos();
  const { flagged, names } = useMemo(
    () =>
      readAnchorFields(
        photos.map((photo) => ({ path: photo.path, data: fileOf(photo, current) ?? {} })),
      ),
    [photos, current],
  );
  const anchor = definitiveAnchor(byDay, flagged);
  const places = anchorPlaces(byDay, anchor, names);
  const photoAt = (path: string) => photos.filter((photo) => photo.path === path);
  /** Moves the Grid Anchor to path, shifting every row, or takes it away when path is null. */
  const moveAnchor = (path: string | null) => {
    const off = [...flagged].filter((p) => p !== path).flatMap(photoAt);
    const changes = [
      ...off.map((photo) => ({ photo, change: { gridAnchor: false } })),
      ...(path ? photoAt(path) : []).map((photo) => ({ photo, change: { gridAnchor: true } })),
    ];
    save(changedFiles(changes, current));
  };
  /** Names path's row, on the photo that already holds its name; an empty name clears it. */
  const rename = (path: string, name: string) => {
    const holder = photoAt(nameHolder(path, places, names));
    const gridGroupName = name.trim() ? name.trim() : null;
    save(
      changedFiles(
        holder.map((photo) => ({ photo, change: { gridGroupName } })),
        current,
      ),
    );
  };
  return { anchor, places, moveAnchor, rename };
}

interface GridAnchorControlsProps {
  photo: CalendarPhoto;
  anchors: ReturnType<typeof useGridAnchors>;
}

/**
 * The picker's Grid Anchor controls for the day's photo: a button that moves the Grid Anchor here
 * (or takes it away, on the anchor), and once there's an anchor, the optional name of the photo's row.
 */
export function GridAnchorControls({ photo, anchors }: GridAnchorControlsProps) {
  const place = anchors.places.get(photo.path);
  return (
    <div className="flex flex-1 flex-wrap items-center gap-2">
      <AnchorToggle
        anchored={anchors.anchor === photo.path}
        onToggle={() => anchors.moveAnchor(anchors.anchor === photo.path ? null : photo.path)}
      />
      {place && (
        <GroupNameInput
          key={place.name ?? ""}
          saved={place.name ?? ""}
          onSave={(name) => anchors.rename(photo.path, name)}
        />
      )}
    </div>
  );
}

/** The optional name of the photo's row, saved when the field is left or Enter is pressed. */
function GroupNameInput({ saved, onSave }: { saved: string; onSave: (name: string) => void }) {
  const [name, setName] = useState(saved);
  const commit = () => {
    if (name.trim() !== saved.trim()) onSave(name);
  };
  return (
    <Input
      className="h-8 w-48"
      placeholder="Group name (optional)"
      aria-label="Group name"
      value={name}
      onChange={(event) => setName(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
      }}
    />
  );
}

/** The button that moves the Grid Anchor to the day's photo, or takes it away when it's there. */
function AnchorToggle({ anchored, onToggle }: { anchored: boolean; onToggle: () => void }) {
  return (
    <Button
      variant={anchored ? "secondary" : "outline"}
      onClick={onToggle}
      title={`The Grid Anchor and the ${ANCHOR_ROW - 1} photos before it make one row of the feed; every other row is counted from it`}
    >
      <AnchorIcon />
      {anchored ? "Remove Grid Anchor" : "Make Grid Anchor"}
    </Button>
  );
}

/**
 * The outline of a photo's row, dark or light blue by turns, with an anchor badge on the photo
 * that ends the row. Shown over a calendar day or a feed tile.
 */
export function AnchorOutline({ place }: { place: AnchorPlace | undefined }) {
  if (!place) return null;
  const style = groupStyle(place.group);
  return (
    <>
      <span
        className={cn(
          "pointer-events-none absolute inset-0 z-10 rounded-[inherit] ring-3 ring-inset",
          style.ring,
        )}
      />
      {place.isRowEnd && <AnchorBadge style={style} place={place} />}
    </>
  );
}

/**
 * The badge on the photo that ends a row, with the row's name when it has one: solid on the Grid
 * Anchor itself, faint on the anchors worked out from it.
 */
function AnchorBadge({ style, place }: { style: GroupStyle; place: AnchorPlace }) {
  const label = badgeLabel(place);
  return (
    <span
      className={cn(
        "pointer-events-none absolute top-1 right-1 z-20 flex max-w-[80%] items-center gap-0.5 rounded p-0.5 text-[10px] font-medium",
        place.isAnchor ? style.badge : "bg-background/85 text-foreground",
      )}
      title={label}
    >
      <AnchorIcon className="size-3 shrink-0" aria-hidden />
      {place.name && <span className="truncate">{place.name.trim()}</span>}
      <span className="sr-only">{label}</span>
    </span>
  );
}
