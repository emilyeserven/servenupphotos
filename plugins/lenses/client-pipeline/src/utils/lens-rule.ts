import type { CustomLens } from "#queries/lenses";
import { customLenses } from "#queries/lenses";
import type { OverrideSet } from "@servenup/client-pipeline/src/queries/field-rules";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { chosenLens } from "@servenup/client-pipeline/src/utils/custom-lens";
import type { FieldRule } from "@servenup/client-pipeline/src/utils/field-rules";

/** The aperture fields lens writes: none, no aperture when it's manual, or its f-number. */
function apertureFields(lens: CustomLens): OverrideSet {
  if (lens.manualAperture) return { aperture: null, manualAperture: true };
  return lens.aperture === null ? {} : { aperture: lens.aperture, manualAperture: false };
}

/** The fields lens writes over a photo: its name as the lens, and its focal length and aperture when it has them. */
export function lensFields(lens: CustomLens): OverrideSet {
  const focal = lens.focalLength === null ? {} : { focalLength: lens.focalLength };
  return { lens: lens.name, ...focal, ...apertureFields(lens) };
}

/**
 * The rule giving a photo whose `customLens` names one of lenses that lens's fields, as the
 * backend's field rules do; none for a photo without one, or whose lens was removed.
 */
export function ruleOf(lenses: CustomLens[]): FieldRule {
  return (_exif, photo) => {
    const lens = lenses.find((l) => l.id === chosenLens(photo));
    return lens ? lensFields(lens) : {};
  };
}

/** The plugin's field rules (the manifest's `fieldRules`), from the custom lenses as the next Commit will have them. */
export function customLensRule(data: CombinedData | undefined): FieldRule {
  return ruleOf(customLenses(data));
}
