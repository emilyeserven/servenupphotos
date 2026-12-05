import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { PhotoJson } from "#components/edit-in-flight/photo-json";
import type { SlotId } from "#constants/slots.gen";
import type { CombinedData } from "#queries/photos";
import type { PropsOf } from "#utils/slot-props";
import type { BookRef } from "@servenup/shared/utils/in-book";
import type { Liker } from "@servenup/shared/utils/liked-by";

/**
 * What a plugin's client-pipeline part adds to the pipeline, exported as the default of its
 * package's entry file. The pipeline loads it only while the plugin's switch in Settings is on
 * (`docs/plugin-architecture.md`).
 */
export interface PluginManifest {
  /** The plugin's folder name under plugins/, the same ID the backend lists it by. */
  id: string;
  /**
   * The components the plugin adds to each slot, in order. A slot is a place in the pipeline's
   * pages marked `<Slot id="…" />`; `SlotId` lists them all, and `SlotProps` what each passes.
   */
  slots?: { [K in SlotId]?: ComponentType<PropsOf<K>>[] };
  /**
   * The plugin's own page in Settings, listed in Settings' side navigation after the pipeline's own
   * while the plugin is on, at `/settings/<plugin ID>`. Leave it out when the plugin has no settings.
   */
  settings?: PluginSettings;
  /**
   * Who liked each photo, by photo ID, from the photo data as the next Commit will have it: the
   * Gallery's heart badges count them and the Groups picker's Likes filters by them. Leave it out
   * when the plugin doesn't keep likes; with no plugin giving it, the Gallery shows neither.
   */
  likedBy?: (data: CombinedData | undefined) => Map<number, Liker[]>;
  /**
   * The IDs of the photos the plugin keeps off the portfolio, from the photo data as the next Commit
   * will have them, such as the photos that lost in a compare group: Commit leaves them out of
   * ALLPHOTOS.json, so the drafts lists, Next untitled photo and the photo prompts leave them out
   * too (`useHiddenPhotos`). Return the same set for the same data, since it's read in every
   * render. Leave it out when the plugin hides no photo.
   */
  hiddenPhotos?: (data: CombinedData | undefined) => ReadonlySet<number>;
  /**
   * The photo books each photo file is placed in, by the file's path, from the photo data as the
   * next Commit will have it: the Groups picker's Book filters by them. Leave it out when the plugin
   * doesn't keep photo books; with no plugin giving it, the Gallery has no Book filter. Give back the
   * same map for the same data, since it's read on every render.
   */
  inBooks?: (data: CombinedData | undefined) => ReadonlyMap<string, BookRef[]>;
  /**
   * The plugin's own sections of the Photo page, listed after Image in its subnavigation while the
   * plugin is on, at `?section=<section ID>`. Leave it out when the plugin adds none.
   */
  photoSections?: PluginPhotoSection[];
  /**
   * The R2 keys of images the plugin's own files keep, from the photo data as the next Commit will
   * have it, which Explore Bucket marks as the portfolio's like the photos' own images. Leave it out
   * when the plugin keeps no images.
   */
  bucketKeys?: (data: CombinedData | undefined) => string[];
}

/** One of a plugin's sections of the Photo page. */
export interface PluginPhotoSection {
  /** The section's ID in the Photo page's `?section=`, which no other section uses. */
  id: string;
  /** Its name in the Photo page's subnavigation. */
  label: string;
  /** The icon left of its name. */
  icon: LucideIcon;
  /** Draws the section's cards. */
  component: ComponentType<PhotoSectionProps>;
}

/** What the Photo page passes a plugin's section. */
export interface PhotoSectionProps {
  /** The photo's JSON as last saved. */
  saved: PhotoJson;
  /** Other changes are waiting for Save changes. */
  unsaved: boolean;
  /** Saving the photo is under way. */
  disabled: boolean;
}

/** A plugin's page in Settings. */
export interface PluginSettings {
  /** Its name in Settings' side navigation, usually the plugin's name. */
  title: string;
  /** The icon left of its name. */
  icon: LucideIcon;
  /** Draws the page's cards. */
  component: ComponentType;
}

/** Loads one plugin's manifest, as the generated plugin list names it. */
export type PluginLoader = () => Promise<{ default: PluginManifest }>;
