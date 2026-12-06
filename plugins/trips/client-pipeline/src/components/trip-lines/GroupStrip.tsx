import { ChevronDown, ChevronRight, Eye, EyeOff, Merge, Plus, Shuffle } from "lucide-react";
import { useState } from "react";
import { BreakSpots } from "#components/trip-lines/BreakSpots";
import { GroupAreaButton } from "#components/trip-lines/GroupAreaButton";
import { PhotoStrip } from "#components/trip-lines/PhotoStrip";
import { StopsWithWays } from "#components/trip-lines/StopsWithWays";
import type { StripEnds } from "#components/trip-lines/StripEnds";
import type { StripVia } from "#components/trip-lines/ViaList";
import { VisitInsert } from "#components/trip-lines/VisitInsert";
import type { TripVisit } from "#queries/trip-lines";
import { insertChoices, insertedVisit, withGapKeepingStops, withStopWay } from "#utils/stop-insert";
import type { TripPhoto } from "#utils/trip-days";
import type { Gap, GapDraft } from "#utils/trip-gaps";
import { type PhotoGroup, photoGroups, withGroupName, withGroupStart } from "#utils/trip-groups";
import { firstStops, movedVisit, placedVisit, visitsAfter } from "#utils/trip-visits";
import { isWandered, withWandered } from "#utils/trip-wander";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";
import { cn } from "@servenup/client-pipeline/src/utils/utils";

interface GroupStripProps {
  photos: TripPhoto[];
  draft: GapDraft;
  onChange: (draft: GapDraft) => void;
  onHover: (id: number | undefined) => void;
  /** The name of the group shown on its own on the map. */
  focus?: string;
  onFocus: (name: string | undefined) => void;
  /** Moves a photo one place earlier or later in the day. */
  onMove: (id: number, by: -1 | 1) => void;
  /** The via points by the photo they show before, numbered as on the map; left out, none show. */
  vias?: Map<number, StripVia[]>;
  /** Lays the groups out top to bottom, with what happened between them in between, instead of in a row. */
  stacked?: boolean;
  /** Picking the day's start or end spot on the map, from the Start and End at the strip's ends. */
  spots: Pick<StripEnds, "onPick" | "picking">;
}

/**
 * The day's photos in groups, each its own named line: a group starts wherever the photos' place
 * changes, or at a photo split off by hand. Each group collapses to its header.
 */
export function GroupStrip(props: GroupStripProps) {
  const { photos, draft, onChange, onHover, focus, onFocus, onMove, stacked = false } = props;
  const ids = photos.map((p) => p.id);
  const groups = photoGroups(ids, draft.groups);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const toggle = (key: string) =>
    setCollapsed((c) => new Set(c.has(key) ? [...c].filter((k) => k !== key) : [...c, key]));
  const onMoveVisit = (visit: TripVisit, by: -1 | 1) => onChange(movedVisit(draft, visit, ids, by));
  const onOffVisit = (visit: TripVisit) => onChange(placedVisit(draft, visit, undefined));
  return (
    <ol
      className={cn(
        "flex items-start gap-2 pb-2",
        stacked ? "flex-col" : "relative overflow-x-auto",
      )}
      aria-label="The day's photos, by group"
    >
      {groups.map((g, n) => (
        <li
          key={g.key}
          // Stacked, each group is kept to the page's width so a long one scrolls its photos sideways.
          className={cn(
            "flex items-start gap-2",
            stacked ? "w-full flex-col *:max-w-full" : "shrink-0",
          )}
        >
          {n > 0 && (
            <GroupGap
              draft={draft}
              group={g}
              photos={photos}
              onChange={onChange}
              onMoveVisit={onMoveVisit}
              onOffVisit={onOffVisit}
              before={visitsAfter(draft.visits, ids[g.start - 1])}
              stacked={stacked}
              spots={props.spots}
            />
          )}
          <GroupBox
            group={g}
            photos={photos}
            draft={draft}
            onChange={onChange}
            onHover={onHover}
            collapsed={collapsed.has(g.key)}
            onToggle={() => toggle(g.key)}
            focus={focus}
            onFocus={onFocus}
            onMove={onMove}
            onMoveVisit={onMoveVisit}
            onOffVisit={onOffVisit}
            vias={props.vias}
            spots={props.spots}
          />
        </li>
      ))}
    </ol>
  );
}

interface GroupGapProps {
  draft: GapDraft;
  group: PhotoGroup;
  photos: TripPhoto[];
  onChange: (draft: GapDraft) => void;
  onMoveVisit: (visit: TripVisit, by: -1 | 1) => void;
  onOffVisit: (visit: TripVisit) => void;
  /** The trip stops on the route between the two groups. */
  before: TripVisit[];
  /** Whether the groups are stacked, so this sits between them under the first. */
  stacked: boolean;
  /** Picking the spots either side of a break on the map. */
  spots: Pick<StripEnds, "onPick" | "picking">;
}

/** What happened between two groups, the trip stops there, and joining the two. */
function GroupGap(props: GroupGapProps) {
  const { draft, group, photos, onChange, onMoveVisit, before, stacked } = props;
  const a = photos[group.start - 1];
  return (
    <div className={gapClass(stacked)}>
      <StopsWithWays
        visits={before}
        gap={draft.gaps[group.start - 1] ?? "break"}
        onWay={(visit, way) => onChange(withStopWay(draft, visit, way))}
        onMove={onMoveVisit}
        onOff={props.onOffVisit}
        menus
      />
      <PhotoStripGap draft={draft} index={group.start - 1} stops={before} onChange={onChange} />
      <GapBreakSpots {...props} />
      {a && (
        <VisitInsert
          choices={insertChoices(draft.visits)}
          onInsert={(visit) => onChange(insertedVisit(draft, visit, { after: a.id }))}
          icon={Plus}
          className="text-muted-foreground hover:text-foreground"
        />
      )}
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        title="Join to the group before"
        onClick={() => onChange(withGroupStart(draft, Number(group.key), false))}
      >
        <Merge className="size-3.5" aria-hidden />
        <span className="sr-only">Join to the group before</span>
      </Button>
    </div>
  );
}

/** The end of the group before and the start of this one, when a break is between them. */
function GapBreakSpots({ draft, group, photos, onChange, spots }: GroupGapProps) {
  const [a, b] = [photos[group.start - 1], photos[group.start]];
  if (draft.gaps[group.start - 1] !== "break" || !a || !b) return null;
  return <BreakSpots draft={draft} onChange={onChange} around={[a.id, b.id]} spots={spots} />;
}

/** The gap's layout: under the first group, on a dashed line, when stacked; level with the photos in a row. */
function gapClass(stacked: boolean): string {
  return cn(
    "flex flex-col items-center gap-1",
    stacked ? "border-muted-foreground/30 ml-6 border-l-2 border-dashed py-1 pl-4" : "pt-9",
  );
}

/**
 * The gap picker between the last photo of one group and the first of the next: the way after the
 * trip stops between them, if any, which changes without changing the ways to them.
 */
function PhotoStripGap({
  draft,
  index,
  stops,
  onChange,
}: {
  draft: GapDraft;
  index: number;
  /** The trip stops between the two groups. */
  stops: TripVisit[];
  onChange: (d: GapDraft) => void;
}) {
  return (
    <select
      aria-label={`Between photos ${index + 1} and ${index + 2}`}
      className="border-input bg-background h-8 rounded-md border px-1 text-xs"
      value={draft.gaps[index]}
      onChange={(e) => onChange(withGapKeepingStops(draft, stops, index, e.target.value as Gap))}
    >
      {GAP_LABELS.map(([gap, label]) => (
        <option key={gap} value={gap}>
          {label}
        </option>
      ))}
    </select>
  );
}

/** The gaps between groups, as their menu lists them. */
const GAP_LABELS: [GapDraft["gaps"][number], string][] = [
  ["walk", "Walk"],
  ["break", "Break"],
  ["train", "Train"],
  ["subway", "Subway"],
  ["bus", "Bus"],
  ["car", "Car"],
  ["ropeway", "Ropeway"],
  ["transit", "Transit"],
];

interface GroupBoxProps {
  group: PhotoGroup;
  photos: TripPhoto[];
  draft: GapDraft;
  onChange: (draft: GapDraft) => void;
  onHover: (id: number | undefined) => void;
  collapsed: boolean;
  onToggle: () => void;
  focus?: string;
  onFocus: (name: string | undefined) => void;
  onMove: (id: number, by: -1 | 1) => void;
  onMoveVisit: (visit: TripVisit, by: -1 | 1) => void;
  onOffVisit: (visit: TripVisit) => void;
  vias?: Map<number, StripVia[]>;
  spots: Pick<StripEnds, "onPick" | "picking">;
}

/** The day's start and end spots as the strip's ends show and set them. */
function stripEnds(
  draft: GapDraft,
  onChange: (d: GapDraft) => void,
  spots: GroupBoxProps["spots"],
) {
  const onSpot: StripEnds["onSpot"] = (which, spot) => onChange({ ...draft, [which]: spot });
  return { start: draft.start, end: draft.end, onSpot, ...spots };
}

/**
 * How the day got to its first photo from its start spot or the trip stop before that photo, as
 * the strip shows it; none when it has neither.
 */
function startGapShown(draft: GapDraft): Gap | undefined {
  if (!draft.start && firstStops(draft.visits).length === 0) return undefined;
  return draft.startGap ?? "walk";
}

/**
 * The draft with the gap at index i (or the way from the day's start or to its end) changed, the
 * ways to the trip stops in it kept as they were.
 */
function gapChanged(draft: GapDraft, photos: TripPhoto[], i: number, gap: Gap): GapDraft {
  const stops = i >= 0 ? visitsAfter(draft.visits, photos[i]?.id) : [];
  return withGapKeepingStops(draft, stops, i, gap);
}

/** One group: its name, how many photos, collapsing and showing it alone, and its photos. */
function GroupBox(props: GroupBoxProps) {
  const { group, photos, draft, onChange, onHover, collapsed } = props;
  return (
    <div className="flex flex-col gap-1 rounded-md border p-1.5">
      <GroupHeader {...props} />
      {!collapsed && (
        <PhotoStrip
          photos={photos.slice(group.start, group.end)}
          offset={group.start}
          gaps={draft.gaps}
          onGap={(i, gap) => onChange(gapChanged(draft, photos, i, gap))}
          onStopWay={(visit, way) => onChange(withStopWay(draft, visit, way))}
          onHover={onHover}
          onSplit={(id) => onChange(withGroupStart(draft, id, true))}
          onMove={props.onMove}
          onMoveVisit={props.onMoveVisit}
          onInsertVisit={(after, visit) => onChange(insertedVisit(draft, visit, { after }))}
          onInsertFirst={(visit) => onChange(insertedVisit(draft, visit, { first: true }))}
          onOffVisit={props.onOffVisit}
          visits={draft.visits}
          vias={props.vias}
          startGap={startGapShown(draft)}
          endGap={draft.endGap}
          endsDay={group.end === photos.length}
          ends={stripEnds(draft, onChange, props.spots)}
        />
      )}
    </div>
  );
}

/**
 * The group's name field, photo count, its collapse and show-alone buttons, and the area of the
 * place its photos are at.
 */
function GroupHeader({
  group,
  photos,
  draft,
  onChange,
  collapsed,
  onToggle,
  focus,
  onFocus,
}: GroupBoxProps) {
  const name = draft.names?.[group.key] ?? "";
  return (
    <div className="flex items-center gap-1">
      <CollapseButton collapsed={collapsed} onToggle={onToggle} />
      <Input
        aria-label="Group name"
        placeholder="Name this group"
        className="h-7 w-40 text-sm"
        value={name}
        onChange={(e) => onChange(withGroupName(draft, group.key, e.target.value))}
      />
      <span className="text-muted-foreground px-1 text-xs whitespace-nowrap">
        {group.end - group.start} photos
      </span>
      <FocusButton name={name.trim()} focus={focus} onFocus={onFocus} />
      <WanderButton group={group} draft={draft} onChange={onChange} />
      <GroupAreaButton place={photos[group.start]?.place} />
    </div>
  );
}

interface WanderButtonProps {
  group: PhotoGroup;
  draft: GapDraft;
  onChange: (draft: GapDraft) => void;
}

/**
 * Marks the group as an area wandered with no set route, such as a hike: no line through its
 * photos, and the lines before and after it run to its entrance and from its exit once those are
 * set under the map. Pressed again, its photos are walked through again.
 */
function WanderButton({ group, draft, onChange }: WanderButtonProps) {
  const on = isWandered(draft, group);
  return (
    <Button
      variant={on ? "secondary" : "ghost"}
      size="icon"
      className="size-7"
      aria-pressed={on}
      disabled={group.end - group.start < 2}
      title={on ? "Walk through these photos again" : "Wandered this area with no set route"}
      onClick={() => onChange(withWandered(draft, group, !on))}
    >
      <Shuffle className="size-4" aria-hidden />
    </Button>
  );
}

/** Collapses the group to its header, or expands it. */
function CollapseButton({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const Chevron = collapsed ? ChevronRight : ChevronDown;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-7"
      onClick={onToggle}
      title={collapsed ? "Expand" : "Collapse"}
    >
      <Chevron className="size-4" aria-hidden />
    </Button>
  );
}

interface FocusButtonProps {
  name: string;
  focus?: string;
  onFocus: (name: string | undefined) => void;
}

/** Shows the named group alone on the map, the others faded, or every group again. */
function FocusButton({ name, focus, onFocus }: FocusButtonProps) {
  const alone = name !== "" && focus === name;
  const Icon = alone ? EyeOff : Eye;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-7"
      disabled={!name}
      title={alone ? "Show every group" : "Show this group alone on the map"}
      onClick={() => onFocus(alone ? undefined : name)}
    >
      <Icon className="size-4" aria-hidden />
    </Button>
  );
}
