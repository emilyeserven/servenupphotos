import { gearFiles } from "#queries/gear";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";
import {
  GearInfoDescription,
  GearInfoPicture,
} from "@servenup/gear-photos-shared/src/components/GearInfoParts";

/** The gear picture files as the next Commit will have them, or none while they're read. */
function useGearFiles() {
  return gearFiles(useCombinedData().data);
}

/** The camera's or lens's picture at the top of the Gallery's Gear & settings info pane, or a drawing of it. */
export function GearInfoPictureSlot({ kind, name }: PropsOf<"gear-info.picture">) {
  return <GearInfoPicture kind={kind} name={name} files={useGearFiles()} />;
}

/** The few words about the camera or lens under its name in the Gallery's Gear & settings info pane. */
export function GearInfoDescriptionSlot({ kind, name }: PropsOf<"gear-info.description">) {
  return <GearInfoDescription kind={kind} name={name} files={useGearFiles()} />;
}
