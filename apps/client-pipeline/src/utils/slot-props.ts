import type { PlannedPhoto } from "@/utils/instagram-planned";

/**
 * What the host hands the components in each slot that passes them anything, by slot ID. A slot
 * missing here passes nothing. Add a slot here when its `<Slot>` gets a `props` prop.
 */
export interface SlotProps {
  /** One photo on the Planned Posts page, under Mark as Scheduled. */
  "instagram-planned.photo": {
    planned: PlannedPhoto;
    /** The caption the page wrote, with the photo's hashtags at its end. */
    caption: string;
    /** Marks the photo Scheduled and moves to the next one. */
    onQueued: () => void;
  };
}

/** The props the components in slot `K` get. */
export type PropsOf<K extends string> = K extends keyof SlotProps ? SlotProps[K] : object;
