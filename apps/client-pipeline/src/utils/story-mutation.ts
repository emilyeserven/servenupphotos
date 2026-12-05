import { type UseMutationOptions, mutationOptions, useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import type { ExifResponse } from "#queries/exif";
import { storyExifResponse } from "#utils/story-data";

// Runs a mutation once for the pipeline's Storybook stories (docs/storybook.md), so a component
// that takes a mutation's result, such as the photo's EXIF read, shows it from the /api fixtures.

/** `options`' mutation, sent once with `variables` as soon as they're given. */
export function useStoryMutation<TData, TVariables>(
  options: UseMutationOptions<TData, Error, TVariables>,
  variables: TVariables | undefined,
) {
  const mutation = useMutation(options);
  const { mutate } = mutation;
  useEffect(() => {
    if (variables !== undefined) mutate(variables);
  }, [mutate, variables]);
  return mutation;
}

/** Reads a picked photo's EXIF as `exifMutation` does, answering with the sample photo's. */
export const storyExifMutation = mutationOptions({
  mutationKey: ["story-exif"],
  mutationFn: async (_photo: File): Promise<ExifResponse> => storyExifResponse,
});
