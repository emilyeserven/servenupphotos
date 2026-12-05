import { mutationOptions, queryOptions } from "@tanstack/react-query";
import type { ScannedPhotos } from "#queries/data";
import { post } from "#queries/request";
import { type PendingSave, photoChanges } from "#queries/scan-changes";

/**
 * A photo field a plugin's field rules (such as Camera Overrides') or a custom lens can write over
 * its EXIF value: the ones read from EXIF, except the photo's size, and whether its aperture is
 * manual or unknown.
 */
export type OverrideField =
  | "camera"
  | "lens"
  | "aperture"
  | "manualAperture"
  | "exposure"
  | "iso"
  | "focalLength"
  | "gpsPosition"
  | "createDate"
  | "country"
  | "city";

/** One value a photo file has for a field: a string, a number, true or false, or null for none. */
export type OverrideValue = string | number | boolean | null;

/** A field the overrides can set, with how a page that edits them writes it. */
export interface OverrideFieldInfo {
  field: OverrideField;
  /** Its name, such as "Focal length". */
  label: string;
  /** "number" for a field the photo files have as a number, such as 5.6 for f/5.6; "boolean" for yes or no. */
  type: "text" | "number" | "boolean";
}

/** The fields, in the order the page offers them. */
export const OVERRIDE_FIELDS: OverrideFieldInfo[] = [
  { field: "camera", label: "Camera", type: "text" },
  { field: "lens", label: "Lens", type: "text" },
  { field: "focalLength", label: "Focal length (mm)", type: "number" },
  { field: "aperture", label: "Aperture (f-number)", type: "number" },
  { field: "manualAperture", label: "Manual/unknown aperture", type: "boolean" },
  { field: "exposure", label: "Exposure (s)", type: "text" },
  { field: "iso", label: "ISO", type: "number" },
  { field: "gpsPosition", label: "GPS position", type: "text" },
  { field: "createDate", label: "Date taken", type: "text" },
  { field: "country", label: "Country", type: "text" },
  { field: "city", label: "City", type: "text" },
];

/** The field's name, such as "Focal length (mm)". */
export function fieldLabel(field: OverrideField): string {
  return OVERRIDE_FIELDS.find((f) => f.field === field)?.label ?? field;
}

/** Fields a rule writes, such as `{ lens: "7Artisans 21mm", aperture: 1.4 }`. */
export type OverrideSet = Partial<Record<OverrideField, OverrideValue>>;

/** One field applying the overrides and custom lenses again changes in a photo file. */
export interface FieldChange {
  /** One of the override fields, or `exifOriginals`, where the EXIF values they replaced are kept. */
  field: string;
  /** Its value now; null when the file doesn't have it. */
  from: unknown;
  to: unknown;
}

/** What applying the overrides and custom lenses again would change in every photo file. */
interface ReapplyPreview extends ScannedPhotos {
  /** How many files the switched-on plugins' field rules come from, such as camera and lens overrides. */
  overrides: number;
  files: { path: string; fileUrl: string; camera: string; changes: FieldChange[] }[];
}

interface ReapplyResult extends PendingSave {
  files: number;
  fields: number;
}

/** Reads every photo file and previews applying the overrides and custom lenses to it again. */
export const reapplyPreviewQuery = queryOptions({
  queryKey: ["data", "camera-overrides"],
  queryFn: () => post<ReapplyPreview>("/api/data/camera-overrides/preview", {}),
  retry: false,
  refetchOnWindowFocus: false,
  staleTime: 0,
});

/** Applies the overrides and custom lenses again to every photo file, as changes waiting for Commit. */
export const reapplyMutation = mutationOptions({
  mutationKey: ["data", "camera-overrides", "apply"],
  meta: { saves: true, changes: (result) => photoChanges(result as ReapplyResult) },
  mutationFn: () => post<ReapplyResult>("/api/data/camera-overrides", {}),
});
