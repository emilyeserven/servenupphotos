import { settingEntries, settingMutations } from "@servenup/client-pipeline/src/queries/data-files";
import type {
  OverrideField,
  OverrideSet,
  OverrideValue,
} from "@servenup/client-pipeline/src/queries/field-rules";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";

/** A rule's condition: photos whose EXIF has `field` set to `value`, such as the lens "21.0 mm". */
export interface OverrideCondition {
  field: OverrideField;
  value: OverrideValue;
}

/** One rule of a camera or lens override; a later rule's value for a field wins. */
export interface OverrideRule {
  /** Null for every photo taken with the camera (or lens). */
  when: OverrideCondition | null;
  set: OverrideSet;
}

/**
 * A camera override file: what to write instead of the EXIF values of the photos taken with one
 * camera, such as "Fujifilm X-T5" for the camera "X-T5". Commit combines them into CAMERAOVERRIDES.json.
 */
export interface CameraOverride {
  /** Made from the camera when the override is made, and kept after that. */
  id: string;
  /** The camera as its photos' EXIF names it, such as "X-T5". */
  camera: string;
  rules: OverrideRule[];
}

function isOverride(value: unknown): value is CameraOverride {
  const v = value as Partial<CameraOverride> | null;
  return typeof v?.camera === "string" && Array.isArray(v.rules);
}

/** The camera overrides as the next Commit will have them: CAMERAOVERRIDES.json with the changes since. */
export const cameraOverrides = settingEntries("cameras", isOverride);

const overrideMutations = settingMutations<CameraOverride>("cameras", "camera-overrides/cameras");

/** Saves a camera override, new or changed, as a change waiting for Commit. */
export const saveOverrideMutation = overrideMutations.save;

/** Removes a camera override, as a change waiting for Commit. */
export const deleteOverrideMutation = overrideMutations.remove;

/**
 * A lens override file: what to write instead of the EXIF values of the photos taken with one lens,
 * whatever the camera, such as "Fujinon XF 23mm F1.4 R" for the lens "XF23mmF1.4 R". Commit combines
 * them into CAMERAOVERRIDESLENSES.json.
 */
export interface LensOverride {
  /** Made from the lens when the override is made, and kept after that. */
  id: string;
  /** The lens as its photos' EXIF names it, such as "XF23mmF1.4 R". */
  lens: string;
  /** Made before the rules of the photo's camera override, so those win where both set a field. */
  rules: OverrideRule[];
}

function isLensOverride(value: unknown): value is LensOverride {
  const v = value as Partial<LensOverride> | null;
  return typeof v?.lens === "string" && Array.isArray(v.rules);
}

/** The lens overrides as the next Commit will have them: CAMERAOVERRIDESLENSES.json with the changes since. */
export const lensOverrides = settingEntries("lensoverrides", isLensOverride);

const lensOverrideMutations = settingMutations<LensOverride>(
  "lensoverrides",
  "camera-overrides/lenses",
);

/** Saves a lens override, new or changed, as a change waiting for Commit. */
export const saveLensOverrideMutation = lensOverrideMutations.save;

/** Removes a lens override, as a change waiting for Commit. */
export const deleteLensOverrideMutation = lensOverrideMutations.remove;

/** The camera and lens overrides, which a photo's fields are worked out with together. */
export interface Overrides {
  cameras: CameraOverride[];
  lenses: LensOverride[];
}

/** The camera and lens overrides as the next Commit will have them. */
export function allOverrides(data: CombinedData | undefined): Overrides {
  return { cameras: cameraOverrides(data), lenses: lensOverrides(data) };
}
