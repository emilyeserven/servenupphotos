import { type FieldRules, overrideChanges } from "#utils/field-rules";
import type { CombinedPhoto } from "#utils/group-photos";
import { CUSTOM_LENS } from "#utils/photo-fields";

/** The ID of the custom lens chosen for photo, or null when it has none. */
export function chosenLens(photo: CombinedPhoto): string | null {
  const id = photo[CUSTOM_LENS];
  return typeof id === "string" && id ? id : null;
}

/** The lens chosen for a photo on the Photo page, and whether its aperture is manual or unknown. */
export interface LensChoice {
  /** The chosen custom lens's ID (from the Custom Lenses plugin), or null to go by the EXIF and the camera overrides. */
  customLens: string | null;
  /** Whether the photo has no aperture because it was set on the lens by hand or isn't known. */
  manualAperture: boolean;
}

/** The lens choice photo was saved with. */
export function savedLensChoice(photo: CombinedPhoto): LensChoice {
  return { customLens: chosenLens(photo), manualAperture: photo.manualAperture === true };
}

/** The fields setting manual to what photo has writes: none when it's the same, else no aperture when it's set. */
function manualFields(photo: CombinedPhoto, manual: boolean): Record<string, unknown> {
  if (manual === (photo.manualAperture === true)) return {};
  return manual ? { manualAperture: true, aperture: null } : { manualAperture: false };
}

/** photo with choice written into it, before the camera overrides and the lens are applied. */
export function withLensChoice(photo: CombinedPhoto, choice: LensChoice): CombinedPhoto {
  const lens = choice.customLens === chosenLens(photo) ? {} : { [CUSTOM_LENS]: choice.customLens };
  return { ...photo, ...lens, ...manualFields(photo, choice.manualAperture) };
}

/** Whether choice picks another custom lens than photo has, which applies the camera overrides with it. */
export function lensChanged(photo: CombinedPhoto, choice: LensChoice): boolean {
  return choice.customLens !== chosenLens(photo);
}

/** Whether choice names a custom lens or a manual aperture, rather than going by the EXIF. */
export function hasLensChoice(choice: LensChoice): boolean {
  return choice.customLens !== null || choice.manualAperture;
}

/**
 * Whether the field rules (such as the chosen custom lens's) set photo's aperture as manual or
 * unknown with choice made, whatever its own Manual/unknown aperture box says.
 */
export function manualByRules(
  rules: FieldRules,
  photo: CombinedPhoto,
  choice: LensChoice,
): boolean {
  const unchecked = withLensChoice(photo, { ...choice, manualAperture: false });
  return { ...unchecked, ...overrideChanges(rules, unchecked) }.manualAperture === true;
}
