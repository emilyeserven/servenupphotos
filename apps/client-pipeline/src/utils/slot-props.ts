import type { PlannedPhoto } from "#utils/instagram-planned";

/**
 * What the host hands the components in each slot that passes them anything, by slot ID. A slot
 * missing here passes nothing. Add a slot here when its `<Slot>` gets a `props` prop.
 */
export interface SlotProps {
  /** At the end of the sidebar's Pipeline section, for a plugin's page (a `NavItem`). */
  "sidebar.pipeline": {
    /** Closes the sidebar's sheet on a phone after a link is followed. */
    onNavigate: () => void;
  };
  /** At the end of the sidebar's Organize section, for a plugin's page (a `NavItem`). */
  "sidebar.organize": {
    /** Closes the sidebar's sheet on a phone after a link is followed. */
    onNavigate: () => void;
  };
  /** At the end of the sidebar's Publish section, for a plugin's page (a `NavItem`). */
  "sidebar.publish": {
    /** Closes the sidebar's sheet on a phone after a link is followed. */
    onNavigate: () => void;
  };
  /** Below the sidebar's page groups, for a plugin's own group of links. */
  "sidebar.nav-end": {
    /** Closes the sidebar's sheet on a phone after a link is followed. */
    onNavigate: () => void;
  };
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
