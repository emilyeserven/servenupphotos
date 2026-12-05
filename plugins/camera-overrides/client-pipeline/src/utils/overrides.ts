import { allOverrides, type OverrideRule, type Overrides } from "#queries/overrides";
import type { OverrideField, OverrideSet } from "@servenup/client-pipeline/src/queries/field-rules";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { canonicalJson } from "@servenup/client-pipeline/src/utils/combined";
import {
  type ExifValues,
  exifValue,
  type FieldRule,
  type FieldRules,
  sameValue,
} from "@servenup/client-pipeline/src/utils/field-rules";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";

/** Whether rule applies to a photo with the EXIF values exif. */
function applies(rule: OverrideRule, exif: ExifValues): boolean {
  return rule.when === null || sameValue(exif[rule.when.field], rule.when.value);
}

/**
 * The rules for a photo with the EXIF values exif, in the order they're made: its lens override's,
 * then its camera override's, so a rule for the camera wins over one for the lens.
 */
function rulesFor(overrides: Overrides, exif: ExifValues): OverrideRule[] {
  const forLens = overrides.lenses.filter((o) => o.lens === exif.lens);
  const forCamera = overrides.cameras.filter((o) => o.camera === exif.camera);
  return [...forLens, ...forCamera].flatMap((o) => o.rules);
}

/** The fields overrides write over a photo with the EXIF values exif, as the backend writes them. */
function overridesRule(overrides: Overrides): FieldRule {
  return (exif) => {
    const sets = rulesFor(overrides, exif)
      .filter((rule) => applies(rule, exif))
      .map((rule) => rule.set);
    return Object.assign({}, ...sets) as OverrideSet;
  };
}

/** The plugin's field rules, from the camera and lens overrides as the next Commit will have them. */
export function cameraOverridesRule(data: CombinedData | undefined): FieldRule {
  return overridesRule(allOverrides(data));
}

/** overrides as the only field rules, to count the photos they change on their own. */
export function onlyThese(overrides: Overrides): FieldRules {
  return { rules: [overridesRule(overrides)], frozen: false };
}

/** The field an override is for: the camera, or the lens. */
export type OverrideSubject = "camera" | "lens";

/** The text value of field in the photo's EXIF, or "" when it has none. */
function exifText(photo: CombinedPhoto, field: OverrideSubject): string {
  const value = exifValue(photo, field);
  return typeof value === "string" ? value : "";
}

/** One camera or lens the photos' EXIF names, with how many photos and its override, if it has one. */
export interface SubjectRow<T> {
  /** The camera or lens as the EXIF names it. */
  name: string;
  photos: number;
  override?: T;
}

/**
 * Every camera (or lens) the photos' EXIF names or an override is for, by name. `nameOf` is the
 * camera or lens an override is for.
 */
export function subjectRows<T>(
  photos: CombinedPhoto[],
  field: OverrideSubject,
  overrides: T[],
  nameOf: (override: T) => string,
): SubjectRow<T>[] {
  const counts = new Map<string, number>(overrides.map((o) => [nameOf(o), 0]));
  for (const name of photos.map((photo) => exifText(photo, field)).filter(Boolean)) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, n]) => ({
      name,
      photos: n,
      override: overrides.find((o) => nameOf(o) === name),
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name));
}

/** The photos whose EXIF field (camera or lens) is name. */
export function subjectPhotos(
  photos: CombinedPhoto[],
  field: OverrideSubject,
  name: string,
): CombinedPhoto[] {
  return photos.filter((photo) => exifText(photo, field) === name);
}

/** One EXIF value of a field among a camera's (or lens's) photos, with how many photos have it. */
export interface ValueCount {
  value: ExifValues[OverrideField];
  photos: number;
}

/** The EXIF values of field among photos, most photos first. */
export function exifValueCounts(photos: CombinedPhoto[], field: OverrideField): ValueCount[] {
  const counts = new Map<string, ValueCount>();
  for (const value of photos.map((photo) => exifValue(photo, field))) {
    const key = canonicalJson(value);
    const count = counts.get(key) ?? { value, photos: 0 };
    counts.set(key, { ...count, photos: count.photos + 1 });
  }
  return [...counts.values()].toSorted((a, b) => b.photos - a.photos);
}
