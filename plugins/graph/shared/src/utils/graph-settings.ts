import type { GraphStat } from "#utils/graph-data";
import { photos as allPhotos } from "@servenup/shared/utils/all-photos";
import { type RangeKey, rangeValues } from "@servenup/shared/utils/camera-filters";
import { SETTING_FORMATS } from "@servenup/shared/utils/photo-settings";
import type { Photo } from "@servenup/shared/utils/photos";
import { type Bucket, bucketGroup, type StatGroup } from "@servenup/shared/utils/stat-groups";

/** A camera setting's value as a row: written as a photographer would, filtering to just that value. */
function settingBucket(key: RangeKey, value: string): Bucket {
  const write = SETTING_FORMATS.find(([name]) => name === key)![1];
  return { key: value, label: write(value), filter: { [key]: `${value}-${value}` } };
}

/**
 * A group of every value of the setting any photo has, lowest first, such as f/1.4 to f/16, with
 * how many of the list's photos have each: 0 for the ones the filters leave out, so the axis keeps
 * its whole scale.
 */
function settingGroup(key: RangeKey, title: string) {
  const buckets = rangeValues(allPhotos, key).map((value) => settingBucket(key, value));
  return (list: Photo[]): StatGroup =>
    bucketGroup(
      title,
      list,
      buckets,
      (photo, bucket) => String(photo.settings[key]) === bucket.key,
      true,
    );
}

/** The camera settings as stats for the Graph page, under Technical: each value the photos were taken at. */
export const SETTING_STATS: GraphStat[] = (
  [
    ["aperture", "Aperture"],
    ["exposure", "Exposure"],
    ["iso", "ISO"],
    ["focalLength", "Focal length (mm)"],
  ] as const
).map(([key, label]) => ({
  id: key,
  label,
  section: "Technical",
  build: settingGroup(key, label),
}));
