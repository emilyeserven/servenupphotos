import { useQuery } from "@tanstack/react-query";
import { printPresetsQuery } from "#queries/presets";
import { PRESET_SIZES, type PresetSize } from "#utils/print-quality";

/**
 * The size picker's print sizes: the ones saved on Printing's Settings page, or the standard ones
 * while none are saved or they're still loading.
 */
export function usePrintPresets(): readonly PresetSize[] {
  const { data } = useQuery(printPresetsQuery);
  return data?.presets ?? PRESET_SIZES;
}
