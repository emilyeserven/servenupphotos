import { Slot } from "#components/slot";
import type { GearInfoSlotProps } from "@servenup/shared/components/gear-info-slot";

/**
 * The portfolio's slots in the Gear & settings info pane, which the shared pane draws through
 * `GearInfoSlotProvider`: the picture above the camera's or lens's name, and the description under
 * it. With no plugin adding to them, the pane shows only the name and the details.
 */
export function renderGearInfoSlot({ place, kind, name }: GearInfoSlotProps) {
  return place === "picture" ? (
    <Slot id="gear-info.picture" kind={kind} name={name} />
  ) : (
    <Slot id="gear-info.description" kind={kind} name={name} />
  );
}
