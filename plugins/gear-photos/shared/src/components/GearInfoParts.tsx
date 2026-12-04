import { GearPicture } from "#components/GearGraphics";
import { type GearFile, type GearKind, gearFileIn } from "#utils/gear-files";

/** Which camera or lens the Gear & settings info pane shows, and the gear files to find its own in. */
interface GearInfoPartProps {
  kind: GearKind;
  name: string;
  files: readonly GearFile[];
}

/** The camera's or lens's own picture from the Gear Pictures page at the top of the info pane, or a drawing of it. */
export function GearInfoPicture({ kind, name, files }: GearInfoPartProps) {
  return <GearPicture kind={kind} name={name} file={gearFileIn(files, kind, name)} />;
}

/** The few words about the camera or lens from the Gear Pictures page, under its name, or nothing. */
export function GearInfoDescription({ kind, name, files }: GearInfoPartProps) {
  const description = gearFileIn(files, kind, name)?.description;
  return description ? <p className="text-muted-foreground">{description}</p> : null;
}
