import { Link } from "@tanstack/react-router";
import { ScaleIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { fileId, useCompareEdits } from "#hooks/use-compare-edits";
import { useGroups } from "#hooks/use-groups";
import { marksById } from "#queries/compare";
import { IconToolButton } from "@servenup/client-pipeline/src/components/icon-tool-button";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@servenup/client-pipeline/src/components/ui/dialog";
import { SingleCombobox } from "@servenup/client-pipeline/src/components/ui/single-combobox";
import type { InFlightFileRead } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { canCompare } from "@servenup/client-pipeline/src/utils/compare-groups";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { count } from "@servenup/shared/utils/words";

/** The compare group the photo is in, as the next Commit will have it, or undefined when it's in none. */
function useGroupOf(file: InFlightFileRead): string | undefined {
  const { data } = useCombinedData();
  const id = fileId(file);
  const group = id === undefined ? undefined : marksById(data).get(id)?.group;
  return group?.trim() || undefined;
}

/**
 * A button that puts the photo in a compare group, to weigh it head-to-head against other photos
 * before deciding which gets posted, or names the group it's in. Nothing for a photo whose JSON
 * couldn't be read, that's being removed or that has no ID yet.
 */
function CompareButton({
  file,
  className,
  iconOnly,
}: {
  file: InFlightFileRead & { inFlight?: string };
  className?: string;
  /** Show only the scale icon, with its name on hover, as in a Gallery tile's button group. */
  iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const group = useGroupOf(file);
  if (!canCompare(file) || fileId(file) === undefined) return null;
  return (
    <>
      <CompareTrigger
        group={group}
        iconOnly={iconOnly}
        className={className}
        onClick={() => setOpen(true)}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Compare group</DialogTitle>
            <DialogDescription>
              Photos in a group are weighed head-to-head on the Compare page, to pick the one that
              gets posted. Groups are only in the pipeline; the portfolio never shows them.
            </DialogDescription>
          </DialogHeader>
          {open && <GroupChooser file={file} group={group} onDone={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

/** How the button looks: named after the photo's group when it's in one, or else "Compare". */
function buttonLook(group: string | undefined) {
  if (!group)
    return {
      variant: "ghost" as const,
      className: "text-muted-foreground",
      title: "Compare it head-to-head with others",
      label: "Compare",
    };
  return { variant: "secondary" as const, title: `In the compare group “${group}”`, label: group };
}

/** The button that opens the dialog: `GroupButton`, or only the scale icon named on hover. */
function CompareTrigger({
  iconOnly,
  ...props
}: {
  group?: string;
  iconOnly?: boolean;
  className?: string;
  onClick: () => void;
}) {
  if (!iconOnly) return <GroupButton {...props} />;
  return (
    <IconToolButton
      label={props.group ? `Compare: in “${props.group}”` : "Compare"}
      pressed={Boolean(props.group)}
      icon={<ScaleIcon />}
      className={props.className}
      onClick={props.onClick}
    />
  );
}

function GroupButton({
  group,
  className,
  onClick,
}: {
  group?: string;
  className?: string;
  onClick: () => void;
}) {
  const look = buttonLook(group);
  return (
    <Button
      variant={look.variant}
      size="sm"
      className={cn("max-w-full min-w-0", look.className, className)}
      title={look.title}
      onClick={onClick}
    >
      <ScaleIcon />
      <span className="truncate">{look.label}</span>
    </Button>
  );
}

/** The groups to choose from, as combobox options, with how many photos each has. */
function useGroupOptions() {
  const { groups } = useGroups();
  return groups.map((group) => ({
    value: group.name,
    label: group.name,
    detail: count(group.photos.length, "photo"),
  }));
}

/** Chooses an existing group or names a new one, with Open and Remove when the photo is in one. */
function GroupChooser({
  file,
  group,
  onDone,
}: {
  file: InFlightFileRead;
  group?: string;
  onDone: () => void;
}) {
  const options = useGroupOptions();
  const { setGroup } = useCompareEdits();
  const choose = (name: string) => {
    if (name.trim()) setGroup([file], name.trim());
    onDone();
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span id="compare-group-label" className="text-sm font-medium">
          {group ? "Move to another group" : "Group"}
        </span>
        <SingleCombobox
          aria-labelledby="compare-group-label"
          options={options}
          value={group ?? ""}
          onChange={choose}
          placeholder="Choose a group or type a new name"
          emptyText="No groups yet. Type a name to start one."
          createLabel={(text) => `Start a group named “${text}”`}
          onCreate={choose}
        />
      </div>
      {group && <InGroupActions file={file} group={group} onDone={onDone} />}
    </div>
  );
}

/** Opens the photo's group on the Compare page, or takes the photo out of it. */
function InGroupActions({
  file,
  group,
  onDone,
}: {
  file: InFlightFileRead;
  group: string;
  onDone: () => void;
}) {
  const { setGroup } = useCompareEdits();
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" asChild>
        <Link to="/compare" search={{ group }}>
          <ScaleIcon />
          Compare “{group}”
        </Link>
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setGroup([file], null);
          onDone();
        }}
      >
        <XIcon />
        Take out of the group
      </Button>
    </div>
  );
}

/** Compare in a Gallery tile's button group: only the scale icon, named on hover. */
export function GalleryCompareButton({ file }: PropsOf<"gallery.card-tools">) {
  return <CompareButton file={file} iconOnly />;
}

/** Compare in a photo in flight's title row, or on a draft's tile. */
export function FileCompareButton({ file }: PropsOf<"in-flight.file-tools">) {
  return <CompareButton file={file} />;
}
