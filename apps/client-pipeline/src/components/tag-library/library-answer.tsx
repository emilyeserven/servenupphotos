import { useMutation, useQuery } from "@tanstack/react-query";
import { PasteAnswer, type PromptToSend } from "#components/paste-answer";
import { TagLibraryReview } from "#components/tag-library/tag-library-review";
import { usePastedAnswer } from "#hooks/use-pasted-answer";
import { metaGroups } from "#queries/metainfo";
import { organizeQuery } from "#queries/organize";
import { previewTagLibraryMutation } from "#queries/tag-library";
import { useCombinedData } from "#stores/combined-data";
import { filteredNames } from "#utils/tag-prompt";

/**
 * The names the site already filters by, for the Tag library's prompts, once the albums and tags
 * are read (`ready`), and a function that lists them.
 */
export function useFilteredNames() {
  const organize = useQuery(organizeQuery);
  const combined = useCombinedData();
  const filtered = () =>
    organize.data ? filteredNames({ ...organize.data, metaGroups: metaGroups(combined.data) }) : [];
  return { ready: organize.data !== undefined, filtered };
}

/**
 * The box to paste the LLM's answer in the Tag library's JSON into, and its review. `send` is the
 * prompt the box answers, so a plugin such as Hermes can send it and fill the box.
 */
export function LibraryAnswer({ send }: { send?: PromptToSend }) {
  const preview = useMutation(previewTagLibraryMutation);
  const pasted = usePastedAnswer((answer) => preview.mutateAsync({ answer }));
  return (
    <>
      <PasteAnswer pasted={pasted} label="Review the changes" send={send} />
      {pasted.answer && <TagLibraryReview key={pasted.reviews} preview={pasted.answer} />}
    </>
  );
}
