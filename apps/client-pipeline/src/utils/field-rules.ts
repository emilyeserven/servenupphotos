import {
  OVERRIDE_FIELDS,
  type OverrideField,
  type OverrideSet,
  type OverrideValue,
} from "#queries/field-rules";
import { canonicalJson } from "#utils/combined";
import type { CombinedPhoto } from "#utils/group-photos";

/** A photo's EXIF value of each override field, null where it has none. */
export type ExifValues = Record<OverrideField, OverrideValue>;

/**
 * One plugin's field rules (such as Camera Overrides'): the fields it writes over a photo with the
 * EXIF values `exif`, empty for none. `photo` is the photo's JSON, for a rule that goes by something
 * picked for the photo, as Custom Lenses' goes by its `customLens`.
 */
export type FieldRule = (exif: ExifValues, photo: CombinedPhoto) => OverrideSet;

/** Every switched-on plugin's field rules, which a photo's fields are worked out with together. */
export interface FieldRules {
  /** Each switched-on plugin's rules, in plugin ID order, so a later one's value for a field wins. */
  rules: FieldRule[];
  /**
   * Set while a plugin with field rules is off: the fields rules already changed in a saved photo
   * then keep their value, rather than going back to their EXIF value, as the backend does.
   */
  frozen: boolean;
}

/** No field rules, frozen: what the pages work with while no switched-on plugin gives any. */
export const NO_FIELD_RULES: FieldRules = { rules: [], frozen: true };

/** The photo JSON field that keeps the EXIF values of the fields the field rules changed. */
const EXIF_ORIGINALS = "exifOriginals";

/** The fields the field rules changed in photo, with their EXIF values; empty when none. */
function originals(photo: CombinedPhoto): Record<string, unknown> {
  const kept = photo[EXIF_ORIGINALS];
  return typeof kept === "object" && kept !== null ? (kept as Record<string, unknown>) : {};
}

/** The photo's EXIF value of field: the one its exifOriginals kept, or else its own. */
export function exifValue(photo: CombinedPhoto, field: OverrideField): OverrideValue {
  const kept = originals(photo);
  const value = field in kept ? kept[field] : photo[field];
  return (value ?? null) as OverrideValue;
}

/** Whether a and b are the same JSON value. */
export function sameValue(a: unknown, b: unknown): boolean {
  return canonicalJson(a ?? null) === canonicalJson(b ?? null);
}

/** Each override field's EXIF value in photo. */
function exifValues(photo: CombinedPhoto): ExifValues {
  return Object.fromEntries(
    OVERRIDE_FIELDS.map(({ field }) => [field, exifValue(photo, field)]),
  ) as ExifValues;
}

/** The values the photo starts from: its EXIF values, with what earlier rules wrote kept while they're frozen. */
function startingValues(photo: CombinedPhoto, exif: ExifValues, frozen: boolean) {
  const start: Record<string, unknown> = { ...exif };
  if (!frozen) return start;
  for (const field of Object.keys(originals(photo))) start[field] = photo[field] ?? null;
  return start;
}

/**
 * Every override field of photo once the field rules are made over its EXIF values, and its
 * exifOriginals: the EXIF values they replaced. A field none sets is its EXIF value (or, while the
 * rules are frozen, the value it has), as the backend applies them.
 */
function overriddenFields(rules: FieldRules, photo: CombinedPhoto): Record<string, unknown> {
  const exif = exifValues(photo);
  const sets = rules.rules.map((rule) => rule(exif, photo));
  const out = Object.assign(startingValues(photo, exif, rules.frozen), ...sets);
  const kept = OVERRIDE_FIELDS.filter(({ field }) => !sameValue(out[field], exif[field]));
  out[EXIF_ORIGINALS] = Object.fromEntries(kept.map(({ field }) => [field, exif[field]]));
  return out;
}

/** Whether value is null or an empty object, which a file without the field needn't get. */
function isEmpty(value: unknown): boolean {
  return value === null || canonicalJson(value) === "{}";
}

/** Whether applying the overrides would change field, from its value in photo to `to`. */
function changes(photo: CombinedPhoto, field: string, to: unknown): boolean {
  if (!(field in photo)) return !isEmpty(to);
  return !sameValue(photo[field], to);
}

/**
 * The fields applying the field rules (such as Camera Overrides' and the photo's custom lens) to
 * photo would change, with their new values; empty when none.
 */
export function overrideChanges(rules: FieldRules, photo: CombinedPhoto): Record<string, unknown> {
  const next = overriddenFields(rules, photo);
  return Object.fromEntries(Object.entries(next).filter(([f, to]) => changes(photo, f, to)));
}

/** One plugin's field rules as the pages put them together: its ID and its rule, if it gives one. */
export interface PluginRule {
  plugin: string;
  rule?: FieldRule;
}

/**
 * The field rules of the switched-on plugins' `given` rules, in plugin ID order, with `own`'s
 * plugin's rule in place of the one it gives when `own` is given; frozen while any plugin with field
 * rules is off (`off`), as the backend applies them, and none, frozen, while no such plugin is on.
 */
export function fieldRulesOf(
  given: PluginRule[],
  off: boolean,
  own?: Required<PluginRule>,
): FieldRules {
  const rules = given.flatMap(({ plugin, rule }) => {
    if (own && plugin === own.plugin) return [own.rule];
    return rule ? [rule] : [];
  });
  return rules.length === 0 ? NO_FIELD_RULES : { rules, frozen: off };
}
