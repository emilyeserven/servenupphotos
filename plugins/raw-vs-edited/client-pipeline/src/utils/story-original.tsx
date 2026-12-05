import type { ReactNode } from "react";
import { type UneditedOriginal, useUneditedOriginal } from "#hooks/use-unedited-original";
import type { OriginalEntry } from "#utils/unedited-original";
import type { PhotoJson } from "@servenup/client-pipeline/src/components/edit-in-flight/photo-json";
import { storyPhotosById } from "@servenup/client-pipeline/src/utils/story-data";

// Photo 281's unedited original for the Raw vs Edited plugin's Storybook stories
// (docs/storybook.md): the Amsterdam canal whose original the sample pull request adds.

/** The ID of the photo the sample pull request adds an unedited original to. */
const ID = 281;

/** Photo 281's JSON, as the Photo page passes it to the Original section. */
export const storyOriginalPhoto = storyPhotosById.get(ID) as unknown as PhotoJson;

/** Draws `children` with photo 281's original and its state, once the combined lists are read. */
export function StoryOriginal({
  children,
}: {
  children: (original: UneditedOriginal, entry: OriginalEntry) => ReactNode;
}) {
  const original = useUneditedOriginal(ID, storyOriginalPhoto);
  return original.original ? children(original, original.original) : null;
}
