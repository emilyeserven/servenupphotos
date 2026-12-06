import { useMemo } from "react";
import { type FlagItem, FlagList } from "#components/FlagList";
import {
  type PixelationAnswer,
  pixelationPrompt,
  readPixelationAnswer,
} from "#utils/pixelation-prompt";
import { CopyPromptButton } from "@servenup/client-pipeline/src/components/bulk-tagging/pick-controls";
import {
  ContactSheetsButton,
  useContactSheets,
} from "@servenup/client-pipeline/src/components/contact-sheets-button";
import {
  PasteAnswer,
  type PromptToSend,
  UnknownPhotos,
} from "@servenup/client-pipeline/src/components/paste-answer";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { usePastedAnswer } from "@servenup/client-pipeline/src/hooks/use-pasted-answer";
import {
  type AutogroupPhoto,
  autogroupSheetPhotos,
} from "@servenup/client-pipeline/src/utils/compare-autogroup";
import { count } from "@servenup/shared/utils/words";

/**
 * The flagged photos as rows of the list to flag, each with the photo as it is now in `photos`, so
 * a flag made since the review shows.
 */
function flagItems(answer: PixelationAnswer, photos: AutogroupPhoto[]): FlagItem[] {
  const current = new Map(photos.map((entry) => [entry.key, entry]));
  return answer.flagged.map(({ entry, pixelate, flag }) => ({
    entry: current.get(entry.key) ?? entry,
    flag,
    detail: pixelate.length > 0 ? `Pixelate: ${pixelate.join(", ")}` : "Needs pixelation",
  }));
}

interface PixelationCheckProps {
  /** The chosen photos, which the prompt asks about. */
  photos: AutogroupPhoto[];
  /** Every photo that can be checked, so an answer can name photos the prompt didn't ask about. */
  every: AutogroupPhoto[];
}

/** The chosen photos, then every other photo, each once. */
function withEvery(photos: AutogroupPhoto[], every: AutogroupPhoto[]): AutogroupPhoto[] {
  const keys = new Set(photos.map((entry) => entry.key));
  return [...photos, ...every.filter((entry) => !keys.has(entry.key))];
}

/**
 * The pixelation check: copies one prompt linking every chosen photo (and their contact sheets)
 * asking an LLM which show readable license plates or recognizable faces, then reads its JSON
 * answer into a list of photos to flag for re-edit (any photo it names, not only the chosen ones), each linked to the Photo page's face
 * pixelation.
 */
export function PixelationCheck({ photos, every }: PixelationCheckProps) {
  const answerable = useMemo(() => withEvery(photos, every), [photos, every]);
  const pasted = usePastedAnswer((text) => readPixelationAnswer(text, answerable));
  const sheetPhotos = useMemo(() => autogroupSheetPhotos(photos), [photos]);
  const contact = useContactSheets(sheetPhotos);
  const prompt: PromptToSend = {
    feature: "Quality check",
    prompt: () => pixelationPrompt(photos, contact.sheets),
    disabled: photos.length === 0 || contact.pending,
  };
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>License plates and faces</SectionTitle>
      <p className="text-muted-foreground max-w-prose text-sm">
        Copy one prompt into a chat with an LLM, which looks for readable license plates and faces
        someone could recognize. Paste its JSON answer back to list the photos it flagged, with what
        to hide and where.
      </p>
      <ContactSheetsButton state={contact} />
      <CopyPromptButton
        label={`Copy the pixelation prompt for ${count(photos.length, "photo")}`}
        disabled={prompt.disabled}
        prompt={prompt.prompt}
      />
      <PasteAnswer pasted={pasted} label="Review the flagged photos" send={prompt} />
      {pasted.answer && (
        <AnswerView key={pasted.reviews} answer={pasted.answer} photos={answerable} />
      )}
    </section>
  );
}

/** The photos the answer flagged, and the names in it that aren't photos here. */
function AnswerView({ answer, photos }: { answer: PixelationAnswer; photos: AutogroupPhoto[] }) {
  return (
    <>
      <p className="text-sm">
        {answer.flagged.length === 0
          ? "The answer flagged no photos."
          : `The answer flagged ${count(answer.flagged.length, "photo")}.`}
      </p>
      {answer.flagged.length > 0 && (
        <FlagList items={flagItems(answer, photos)} linkLabel="Pixelate faces" />
      )}
      <div className="text-sm">
        <UnknownPhotos names={answer.unknown} noun="flags" />
      </div>
    </>
  );
}
