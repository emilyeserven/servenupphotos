import type { Editable } from "#components/edit-in-flight/photo-json";
import { useEdit, useSave } from "#components/edit-in-flight/use-edit";
import { storyFile } from "#utils/story-data";

// The photo the Photo page edits, for the pipeline's Storybook stories (docs/storybook.md) of its
// parts.

const file = storyFile(0);

/** The first committed photo, as the Photo page edits it. */
export const storyEditable: Editable = {
  file,
  data: file.data as Editable["data"],
  image: { key: file.imageKey ?? "photos/DSCF1234.jpg", url: file.imageUrl ?? "" },
};

/** The Photo page's edit and save for that photo, with no crop saved. */
export function useStoryEdit() {
  const edit = useEdit(storyEditable, null);
  const save = useSave(storyEditable, () => {});
  return { edit, save };
}
