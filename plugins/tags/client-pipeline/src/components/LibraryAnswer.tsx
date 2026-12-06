import { useMutation, useQuery } from "@tanstack/react-query";
import { TagLibraryReview } from "#components/TagLibraryReview";
import { previewTagLibraryMutation } from "#queries/tag-library";
import {
  PasteAnswer,
  type PromptToSend,
} from "@servenup/client-pipeline/src/components/paste-answer";
import { usePastedAnswer } from "@servenup/client-pipeline/src/hooks/use-pasted-answer";
import { useTakenNames } from "@servenup/client-pipeline/src/hooks/use-taken-names";
import { organizeQuery } from "@servenup/client-pipeline/src/queries/organize";
import { filteredNames } from "@servenup/client-pipeline/src/utils/tag-prompt";

/**
 * The names the site already filters by, for the Tag library's prompts, once the albums and tags
 * are read (`ready`), and a function that lists them.
 */
export function useFilteredNames() {
  const organize = useQuery(organizeQuery);
  const taken = useTakenNames();
  const filtered = () => (organize.data ? filteredNames({ ...organize.data, taken }) : []);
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
