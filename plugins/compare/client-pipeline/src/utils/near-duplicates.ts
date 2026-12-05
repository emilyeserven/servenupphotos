import type { NearDuplicates } from "#queries/compare";

/**
 * The near duplicates a new photo was put with, from what the plugin answered when it was saved
 * (the save's `plugins.compare`), or undefined when it wasn't put in a group.
 */
export function nearDuplicatesOf(
  plugins: Record<string, unknown> | undefined,
): NearDuplicates | undefined {
  const answer = plugins?.compare as Partial<NearDuplicates> | undefined;
  if (typeof answer?.group !== "string" || !Array.isArray(answer.photos)) return undefined;
  return {
    id: typeof answer.id === "string" ? answer.id : "",
    group: answer.group,
    photos: answer.photos,
  };
}
