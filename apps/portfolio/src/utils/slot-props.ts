import type { GearKind } from "@servenup/shared/components/gear-info-slot";

/**
 * What the portfolio hands the components in each slot that passes them anything, by slot ID. A
 * slot missing here passes nothing.
 */
export interface SlotProps {
  /** At the top of the Gear & settings info pane, above the camera's or lens's name: its picture. */
  "gear-info.picture": {
    kind: GearKind;
    /** The camera or lens as the photos name it, such as "Fujifilm X-T5". */
    name: string;
  };
  /** In the Gear & settings info pane, under the camera's or lens's name: a few words about it. */
  "gear-info.description": {
    kind: GearKind;
    /** The camera or lens as the photos name it, such as "Fujifilm X-T5". */
    name: string;
  };
}

/** The props the components in slot `K` get. */
export type PropsOf<K extends string> = K extends keyof SlotProps ? SlotProps[K] : object;
