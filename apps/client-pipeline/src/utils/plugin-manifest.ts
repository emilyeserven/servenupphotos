import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { AttentionRow } from "#components/dashboard/needs-attention-table";
import type { PhotoJson } from "#components/edit-in-flight/photo-json";
import type { UpdateDataSection } from "#components/update-data/sections";
import type { SlotId } from "#constants/slots.gen";
import type { CombinedData } from "#queries/photos";
import type { SocialPhoto } from "#queries/publish";
import type { FieldRule } from "#utils/field-rules";
import type { PropsOf } from "#utils/slot-props";
import type { TakenName } from "#utils/taken-names";
import type { AlbumPicker } from "@servenup/shared/utils/album-pickers";
import type { CaptionTemplate } from "@servenup/shared/utils/caption-place-form";
import type { BookRef } from "@servenup/shared/utils/in-book";
import type { Liker } from "@servenup/shared/utils/liked-by";
import type { MetaGroup } from "@servenup/shared/utils/metadata-groups";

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
   * The albums whose photos the plugin picks, such as Smart Albums', from its own data files as the
   * next Commit will have them: album pages, photo counts and the Gallery's filters see the photos
   * in them, and those albums get no Add photos, covers or layout. Give back the same picker for the
   * same data, since it's read on every render. Leave it out when the plugin picks no album's
   * photos.
   */
  albumPicker?: (data: CombinedData | undefined) => AlbumPicker;
  /**
   * The caption templates, as the next Commit will have them, from the plugin that keeps them
   * (Caption Templates): the Photo page's Generate, the Photo Book's captions and Instagram's
   * Planned Posts fill them in, read through `useCaptionTemplates`. With no plugin giving them,
   * there are none.
   */
  captionTemplates?: (data: CombinedData | undefined) => CaptionTemplate[];
  /**
   * Who liked each photo, by photo ID, from the photo data as the next Commit will have it: the
   * Gallery's heart badges count them and the Groups picker's Likes filters by them. Leave it out
   * when the plugin doesn't keep likes; with no plugin giving it, the Gallery shows neither.
   */
  likedBy?: (data: CombinedData | undefined) => Map<number, Liker[]>;
  /**
   * True for the plugin that notes how names are written locally (Localizations): the romanization,
   * local pronunciation and local script fields on the Places panels, the Photo page's places and
   * Trip stops show only while one that says so is on.
   */
  localizesNames?: boolean;
  /**
   * The IDs of the photos the plugin keeps off the portfolio, from the photo data as the next Commit
   * will have them, such as the photos that lost in a compare group: Commit leaves them out of
   * ALLPHOTOS.json, so the drafts lists, Next untitled photo and the photo prompts leave them out
   * too (`useHiddenPhotos`). Return the same set for the same data, since it's read in every
   * render. Leave it out when the plugin hides no photo.
   */
  hiddenPhotos?: (data: CombinedData | undefined) => ReadonlySet<number>;
  /**
   * The fields the plugin writes over a photo's EXIF values, such as a camera's full name, from its
   * own data files as the next Commit will have them, as its backend's `FieldRules` writes them: the
   * Photo page shows and applies them, and photo book captions use them. Leave it out when the
   * plugin writes none; while a plugin that gives them is off, what earlier rules wrote stays.
   */
  fieldRules?: (data: CombinedData | undefined) => FieldRule;
  /**
   * The metadata groups the Gallery's Grid filters list, from the plugin's own data files as the
   * next Commit will have them. Leave it out when the plugin keeps none; with no plugin giving them,
   * the filters list no groups.
   */
  metaGroups?: (data: CombinedData | undefined) => MetaGroup[];
  /**
   * The names the plugin keeps that no new tag or album can have, such as its metadata groups', as
   * the next Commit will have them: the tag and album prompts list them as taken, and a pasted tag
   * with one is skipped. Leave it out when the plugin keeps none.
   */
  takenNames?: (data: CombinedData | undefined) => TakenName[];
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
   * The plugin's own subpages of Update Data, listed after the pipeline's own in its side
   * navigation and in the sidebar's Update Data submenu while the plugin is on, at
   * `/update-data/<slug>`. Leave it out when the plugin adds none.
   */
  updateDataSections?: UpdateDataSection[];
  /**
   * The R2 keys of images the plugin's own files keep, from the photo data as the next Commit will
   * have it, which Explore Bucket marks as the portfolio's like the photos' own images. Leave it out
   * when the plugin keeps no images.
   */
  bucketKeys?: (data: CombinedData | undefined) => string[];
  /**
   * The rows the plugin adds to the Dashboard's Needs attention table, such as Instagram's fewer
   * than a week of posts scheduled, sorted with the card's own by urgency. Leave it out when the
   * plugin adds none.
   */
  attentionRows?: (input: AttentionInput) => AttentionRow[];
  /**
   * The day each photo is planned to post on a social media site, by photo ID, from the plugin's
   * own files as the next Commit will have them, such as the Instagram calendar's days: the Photo
   * page's Social media posts show the photo's day, and their date pickers gray out the days other
   * photos have. Leave it out when the plugin plans no posts.
   */
  plannedPostDays?: (data: CombinedData | undefined) => PlannedPostDays;
}

/** What the Needs attention card hands a plugin's `attentionRows`. */
export interface AttentionInput {
  /** Every photo file, as the card read them. */
  photos: SocialPhoto[];
  /** The photo files changed since the last commit, by path (`useChangedPhotoFiles`). */
  changed: Map<string, unknown>;
  /** The combined lists with the changes since, as the next Commit will have them. */
  data: CombinedData | undefined;
  /** Today, as YYYY-MM-DD. */
  today: string;
}

/** The days a plugin plans photos to post on one social media site. */
export interface PlannedPostDays {
  /** The site, as a post's `platform` names it, such as "instagram". */
  platform: string;
  /** Where the days are planned, as the Photo page names it, such as "the Instagram calendar". */
  where: string;
  /** Each planned photo's day, as YYYY-MM-DD, by photo ID. */
  days: ReadonlyMap<number, string>;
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
