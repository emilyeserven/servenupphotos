import { currentType, type GraphConfig, hasYStat } from "#utils/graph-data";
import { type GraphRanges, NO_RANGES } from "#utils/graph-ranges";
import committedPresets from "@servenup/photo-data/graphs/GRAPHS.json";
import { localFile } from "@servenup/shared/utils/localize";

/** What a graph preset sets the graph to: all of its settings. The filters, kept in the URL, stay as they are. */
export type PresetGraph = GraphConfig;

/** A preset's graph as its file keeps it: the Range group's parts that are off are left out. */
export type SavedGraph = Omit<PresetGraph, keyof GraphRanges> & Partial<GraphRanges>;

/**
 * A graph preset file from GRAPHS.json, which the pipeline's Graph Presets page saves: a
 * ready-made graph, such as a photo dot graph of Aperture, or a preset group, which the Graph page shows
 * as one dropdown of its presets among the others.
 */
export interface GraphPresetFile {
  id: string;
  /** A ready-made graph, or a group of them. */
  kind: "preset" | "group";
  /** What its button or dropdown says. */
  name: string;
  /** A preset's one-line caption under its name in the Presets picker, saying what it shows; left out when it has none. */
  description?: string;
  /** Where it sits among the presets and groups, lowest first; a preset in a group, among the group's. */
  order: number;
  /** A preset's group, by ID; left out when it's in none. */
  group?: string;
  /** What a preset sets the graph to; groups leave it out. */
  graph?: SavedGraph;
  /** Whether a preset shows as its own button above the Graph page's Presets and Adjust Graph; left out when it doesn't. */
  spotlight?: boolean;
}

/** A preset on the Graph page: its name, and what it sets the graph to, with the ranges it leaves out turned off. */
export interface GraphPreset {
  id: string;
  name: string;
  /** The one line under its name in the Presets picker; left out for one with none, such as the visitor's own. */
  description?: string;
  graph: Partial<PresetGraph>;
}

/** One button or dropdown in the Graph page's row of presets. */
export type PresetItem =
  | { kind: "preset"; preset: GraphPreset }
  | { kind: "group"; id: string; name: string; presets: GraphPreset[] };

// Like ALLPHOTOS.local.json, GRAPHS.local.json is git-ignored and only there locally.
/** Every graph preset and preset group, from GRAPHS.json. */
const presetFiles: GraphPresetFile[] =
  localFile(
    import.meta.glob<GraphPresetFile[]>("@servenup/photo-data/graphs/GRAPHS.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedPresets as GraphPresetFile[]);

/** Lowest order first, then by name. */
function byOrder(a: GraphPresetFile, b: GraphPresetFile): number {
  return a.order - b.order || a.name.localeCompare(b.name);
}

/** The file as a preset to pick. */
function presetOf(file: GraphPresetFile): GraphPreset {
  const graph = { ...NO_RANGES, ...file.graph, type: currentType(file.graph?.type) };
  return { id: file.id, name: file.name, description: file.description, graph };
}

/** The presets in the group, in their order. */
function groupPresets(files: GraphPresetFile[], group: string): GraphPreset[] {
  return files.filter((file) => file.kind === "preset" && file.group === group).map(presetOf);
}

/** Whether the preset sits in the row itself: it's in no group, or one that isn't there. */
function inRow(file: GraphPresetFile, groups: Set<string>): boolean {
  return file.kind === "group" || !groups.has(file.group ?? "");
}

/** The file as an item of the row, with a group's presets in it. */
function itemOf(file: GraphPresetFile, files: GraphPresetFile[]): PresetItem {
  if (file.kind === "preset") return { kind: "preset", preset: presetOf(file) };
  return { kind: "group", id: file.id, name: file.name, presets: groupPresets(files, file.id) };
}

/**
 * The Graph page's row of presets, in order: each preset in no group as a button, and each group
 * as a dropdown of its presets. A group with no presets is left out unless `keepEmpty`, as the
 * pipeline lists them.
 */
export function presetRow(files: GraphPresetFile[] = presetFiles, keepEmpty = false): PresetItem[] {
  const sorted = files.toSorted(byOrder);
  const groups = new Set(sorted.filter((file) => file.kind === "group").map((file) => file.id));
  return sorted
    .filter((file) => inRow(file, groups))
    .map((file) => itemOf(file, sorted))
    .filter((item) => keepEmpty || item.kind === "preset" || item.presets.length > 0);
}

/** One section of the Presets picker: a preset group, or the presets in none, with its presets in order. */
export interface PresetSection {
  /** The group's ID, or "" for the presets in no group. */
  id: string;
  name: string;
  presets: GraphPreset[];
}

/** What the section of the presets in no group is called: Other beside groups, or Presets alone. */
function looseName(groups: PresetSection[]): string {
  return groups.length > 0 ? "Other" : "Presets";
}

/**
 * The Presets picker's sections: each preset group with presets in it, in order, then the presets
 * in no group, when there are any.
 */
export function presetSections(files: GraphPresetFile[] = presetFiles): PresetSection[] {
  const row = presetRow(files);
  const groups = row.flatMap((item) => (item.kind === "group" ? [item] : []));
  const loose = row.flatMap((item) => (item.kind === "preset" ? [item.preset] : []));
  if (loose.length === 0) return groups;
  return [...groups, { id: "", name: looseName(groups), presets: loose }];
}

/** The presets the pipeline spotlights, in order, shown as buttons above the Graph page's Presets. */
export function spotlightPresets(files: GraphPresetFile[] = presetFiles): GraphPreset[] {
  return files
    .toSorted(byOrder)
    .filter((file) => file.kind === "preset" && file.spotlight)
    .map(presetOf);
}

/** Every preset the site's GRAPHS.json has, in or out of groups, which a link can name by ID instead of its settings. */
export function builtInPresets(files: GraphPresetFile[] = presetFiles): GraphPreset[] {
  return files.filter((file) => file.kind === "preset").map(presetOf);
}

/** Whether the graph type draws the setting: a second stat on the y axis is only a scatterplot's or heatmap's. */
function usedBy(key: string, graph: Partial<PresetGraph>): boolean {
  return key !== "y" || hasYStat(currentType(graph.type));
}

/**
 * Whether the graph is set as the preset sets it, so the Presets picker checks it off. A setting
 * the preset's graph type doesn't draw, such as a photo dot graph's y axis stat, isn't compared,
 * since a link leaves it out and it can be anything.
 */
export function presetIsOn(preset: GraphPreset, config: GraphConfig): boolean {
  return Object.entries(preset.graph).every(
    ([key, value]) => !usedBy(key, preset.graph) || config[key as keyof GraphConfig] === value,
  );
}
