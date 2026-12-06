import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import type { CaptionTemplate } from "@servenup/shared/utils/caption-place-form";

/**
 * The caption templates as the next Commit will have them, by name, from the switched-on plugin
 * that keeps them (its manifest's `captionTemplates`); none while Caption Templates is off. The
 * Photo page's Generate, the Photo Book's captions and Instagram's Planned Posts fill them in.
 */
export function useCaptionTemplates(): CaptionTemplate[] {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  return manifests.flatMap((manifest) => manifest.captionTemplates?.(data) ?? []);
}
