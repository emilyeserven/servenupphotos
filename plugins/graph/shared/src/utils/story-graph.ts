import type { GraphConfig } from "#utils/graph-data";
import { NO_RANGES } from "#utils/graph-ranges";
import { photos } from "@servenup/shared/utils/all-photos";
import type { Photo } from "@servenup/shared/utils/photos";

// The photos and graph settings for the Graph plugin's Storybook stories (docs/storybook.md).

/** Every photo, which the stories' graphs count. */
export const storyGraphPhotos: Photo[] = [...photos];

/** A graph's settings: a stacked bar of the photos each year, split by season, with `change` over them. */
export function storyGraph(change: Partial<GraphConfig> = {}): GraphConfig {
  return {
    ...NO_RANGES,
    type: "bar",
    x: "year",
    measure: "count",
    y: "season",
    split: "season",
    stacked: true,
    sort: "group",
    limit: 0,
    ...change,
  };
}
