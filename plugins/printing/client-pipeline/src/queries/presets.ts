import { mutationOptions, queryOptions } from "@tanstack/react-query";
import type { PresetSize } from "#utils/print-quality";
import { put, requestJson } from "@servenup/client-pipeline/src/queries/request";

/**
 * The answer of `GET /api/printing/presets` and the body of `PUT`: the size picker's print sizes, or
 * null while they've never been changed and the standard ones are used.
 */
interface PresetsBody {
  /** The print sizes in the order the picker lists them; null for the standard ones. */
  presets: PresetSize[] | null;
}

/** The print sizes saved on Printing's Settings page. */
export const printPresetsQuery = queryOptions({
  queryKey: ["printing", "presets"],
  queryFn: () => requestJson<PresetsBody>("/api/printing/presets"),
});

/** Saves the print sizes; an empty list goes back to the standard ones. */
export const savePrintPresetsMutation = mutationOptions({
  mutationFn: (presets: PresetSize[]) => put<PresetsBody>("/api/printing/presets", { presets }),
});
