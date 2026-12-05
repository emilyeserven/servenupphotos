import type { PlannedPhoto } from "#utils/instagram-planned";
import type { GearKind } from "@servenup/shared/components/gear-info-slot";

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
  /** At the end of the sidebar's Configuration section, for a plugin's page (a `NavItem`). */
  "sidebar.configuration": {
    /** Closes the sidebar's sheet on a phone after a link is followed. */
    onNavigate: () => void;
  };
  /** Below the sidebar's page groups, for a plugin's own group of links. */
  "sidebar.nav-end": {
    /** Closes the sidebar's sheet on a phone after a link is followed. */
    onNavigate: () => void;
  };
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
  /** Above an answer box that has its prompt, for a plugin that sends the prompt to an LLM. */
  "paste-answer.send": {
    /** The page sending it, such as "Bulk tagging". */
    feature: string;
    /** Makes the prompt. */
    prompt: () => string;
    /** True while the prompt can't be made yet. */
    disabled: boolean;
    /** Puts the LLM's answer in the box, ready to review. */
    onAnswer: (answer: string) => void;
  };
  /** In the Photo page's Posts & related section, under the social media posts. */
  "photo-page.sharing": {
    /** The photo's JSON as last saved. */
    saved: Record<string, unknown>;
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
