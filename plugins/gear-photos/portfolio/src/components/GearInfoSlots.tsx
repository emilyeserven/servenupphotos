import { gearFiles } from "#utils/gear-photos";
import {
  GearInfoDescription,
  GearInfoPicture,
} from "@servenup/gear-photos-shared/src/components/GearInfoParts";
import type { PropsOf } from "@servenup/portfolio/src/utils/slot-props";

/** The camera's or lens's picture at the top of the Gear & settings info pane, or a drawing of it. */
export function GearInfoPictureSlot({ kind, name }: PropsOf<"gear-info.picture">) {
  return <GearInfoPicture kind={kind} name={name} files={gearFiles} />;
}

/** The few words about the camera or lens under its name in the Gear & settings info pane. */
export function GearInfoDescriptionSlot({ kind, name }: PropsOf<"gear-info.description">) {
  return <GearInfoDescription kind={kind} name={name} files={gearFiles} />;
}
