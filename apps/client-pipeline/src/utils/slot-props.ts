import type { ReactNode } from "react";
import type { Editable } from "#components/edit-in-flight/photo-json";
import type { Edit, Save } from "#components/edit-in-flight/use-edit";
import type { Group } from "#queries/organize";
import type { InFlightFileRead, PublishedFile } from "#queries/photos";
import type { PixelateSave } from "#queries/versions";
import type { LensChoice } from "#utils/custom-lens";
import type { FaceBox } from "#utils/face-boxes";
import type { PlannedPhoto } from "#utils/instagram-planned";
import type { DayPhoto, PlannedShift } from "#utils/timezone-shift-plan";
import type { GearKind } from "@servenup/shared/components/gear-info-slot";

/**
 * Every slot, by ID, with what the host hands the components in it. Its comment says where the slot
 * is, which the generated Slots reference (`docs/reference/slots.md`) shows, so `pnpm check
 * reference-docs` fails on a slot missing here; one that passes nothing is `object`. `pnpm
 * plugins:gen` lists the IDs here in `SlotId` too, so a plugin filling a slot another plugin marks
 * still typechecks when the marking plugin's folder is deleted.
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
  /** At the top of a readable album's Photos tab, above its photos: a card for the album, such as its Smart Album rules. */
  "album-page.photos": {
    album: Group;
  };
  /** An album page's Layout tab, for an album whose photos are chosen by hand: its covers and layout editor. */
  "album-page.layout": {
    album: Group;
    /** Every album, for the photos of the album's sub-albums. */
    albums: Group[];
  };
  /** After an album's name in the Albums list: a short note on it, such as Smart Album. */
  "albums-list.marks": {
    album: Group;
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
  /** In a Gallery tile's button group, before Undecided: an icon-only button for the photo. */
  "gallery.card-tools": {
    file: InFlightFileRead;
  };
  /** On a Gallery tile in place of Draft, for a photo the plugin hides (its manifest's `hiddenPhotos`). */
  "gallery.photo-marks": {
    file: InFlightFileRead;
  };
  /** In a photo in flight's title row, after Re-edit: a button for the photo. */
  "in-flight.file-tools": {
    file: InFlightFileRead;
  };
  /** In a photo in flight's title row in place of Draft, for a photo the plugin hides (`hiddenPhotos`). */
  "in-flight.file-marks": {
    file: InFlightFileRead;
  };
  /** On a draft's tile in Photos in Flight, after Undecided: a button for the photo. */
  "drafts.tile-tools": {
    file: InFlightFileRead;
  };
  /** Under the drafts that can't be edited because their images aren't in R2, once R2 was searched. */
  "missing-images.actions": {
    files: PublishedFile[];
  };
  /** Under "Saved … in the batch" on the Photo page, after a new photo is saved. */
  "photo-page.saved": {
    /** What each plugin's `PhotoSaved` answered, by plugin ID; the component reads its own. */
    plugins?: Record<string, unknown>;
  };
  /** Under "Added to the batch" in Bulk Upload, after a photo is saved. */
  "bulk-upload.saved": {
    /** What each plugin's `PhotoSaved` answered, by plugin ID; the component reads its own. */
    plugins?: Record<string, unknown>;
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
  /**
   * In the Photo page's Lens card (a new photo) or the Lens section of its Lens and overrides card (a
   * saved one), above the Manual/unknown aperture box: what picks the photo's lens, as Custom Lenses'
   * dropdown.
   */
  "photo-page.lens": {
    value: LensChoice;
    /** Changes the choice, which saving writes into the photo's JSON with the field rules applied. */
    onChange: (value: LensChoice) => void;
    /** The photo is saved, or saving. */
    disabled: boolean;
  };
  /** In the Photo page's Image section, under the Square Thumbnail: a card for the photo in R2, such as Pixelate faces. */
  "photo-page.image": {
    editable: Editable;
    edit: Edit;
    save: Save;
    /** The rest of the Photo page is saving. */
    disabled: boolean;
  };
  /** In the Raw vs Edited plugin's Pixelate the original card: the face editor on the unedited original. */
  "raw-vs-edited.original-faces": {
    /** The original JPEG in R2, drawn on and searched for faces. */
    image: { key: string; url: string };
    /** The areas saved for the original. */
    saved: FaceBox[];
    /** The areas to start editing from, such as the photo's own scaled into the edit's crop. */
    initial: FaceBox[];
    /** Remakes the original's versions with the areas and saves its file. */
    pixelate: PixelateSave;
    disabled: boolean;
    /** More buttons for the editor's toolbar, given a way to add areas and whether it's locked. */
    tools: (editor: { addAreas: (areas: FaceBox[]) => void }, locked: boolean) => ReactNode;
  };
  /** In the Photo page's Posts & related section, under the social media posts. */
  "photo-page.sharing": {
    /** The photo's JSON as last saved. */
    saved: Record<string, unknown>;
  };
  /** At the top of the Dashboard's left column, for a plugin's card. */
  "dashboard.cards": object;
  /** On the Photo page's Lens and overrides card, after the words saying what the overrides change: where they're set, such as Camera Overrides' link to its page. */
  "photo-page.overrides": object;
  /** The Instagram plugin's tab list, for another plugin's `TabsTrigger`. */
  "instagram.tab-list": object;
  /** The Instagram plugin's tab panels, for another plugin's `TabsContent`. */
  "instagram.tab-panels": object;
  /** One photo on the Planned Posts page, under Mark as Scheduled. */
  "instagram-planned.photo": {
    planned: PlannedPhoto;
    /** The caption the page wrote, with the photo's hashtags at its end. */
    caption: string;
    /** Marks the photo Scheduled and moves to the next one. */
    onQueued: () => void;
  };
  /** In the Timezone Shift card's notes on what else the fix touches: list items (`<li>`). */
  "timezone-shift.notes": {
    /** Each photo's time now and after the fix. */
    plans: PlannedShift[];
    /** Every photo with a date, whether the fix moves it or not. */
    photos: DayPhoto[];
  };
}

/** The props the components in slot `K` get. */
export type PropsOf<K extends string> = K extends keyof SlotProps ? SlotProps[K] : object;
