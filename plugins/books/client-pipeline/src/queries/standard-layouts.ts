import { EMPTY_STANDARD, type StandardLayouts } from "#routes/books/$id/-utils/photo-book-standard";
import { settingEntries, settingMutations } from "@servenup/client-pipeline/src/queries/data-files";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";

function isStandardLayouts(value: unknown): value is StandardLayouts {
  const file = value as Partial<StandardLayouts> | null;
  return file?.id === "standard" && Array.isArray(file.layouts);
}

const standardEntries = settingEntries("booklayouts", isStandardLayouts);

/** The photo books' standard layouts as the next Commit will have them, or none yet. */
export function standardLayoutsFile(data: CombinedData | undefined): StandardLayouts {
  return standardEntries(data)[0] ?? EMPTY_STANDARD;
}

/** Saves the standard layouts and the built-in layouts hidden in every book, as a change waiting for Commit. */
export const saveStandardLayoutsMutation = settingMutations<StandardLayouts>(
  "booklayouts",
  "books/layouts",
).save;
