import { CopyPromptButton } from "#components/bulk-tagging/pick-controls";
import { PasteAnswer, type PromptToSend } from "#components/paste-answer";
import type { DescriptionMode } from "#components/tag-descriptions/description-mode";
import {
  type SaveDescriptions,
  TagDescriptionReview,
} from "#components/tag-descriptions/tag-description-review";
import { usePastedAnswer } from "#hooks/use-pasted-answer";
import type { Group } from "#queries/organize";
import type { CombinedPhoto } from "#utils/group-photos";
import { readDescriptionJudgments, tagJudgePrompt } from "#utils/tag-description-judge";
import { readTagDescriptions, tagDescriptionPrompt } from "#utils/tag-description-prompt";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

interface TagDescriptionBatchProps {
  /** What to do with the batch's descriptions: write them, rewrite them or judge them. */
  mode: DescriptionMode;
  /** The tags to describe this time. */
  batch: Group[];
  /** Every tag, to match the answer's names against and show described ones as examples. */
  tags: Group[];
  /** The photos ALLPHOTOS.json lists, for what each tag is used with. */
  photos: CombinedPhoto[];
  save: SaveDescriptions;
  /** Runs once the batch's reviewed descriptions are saved. */
  onSaved?: () => void;
}

/** The batch's tags, their prompt, the box to paste the answer into, and its review. */
export function TagDescriptionBatch(props: TagDescriptionBatchProps) {
  if (props.batch.length === 0) {
    return (
      <EmptyNote>
        Every tag {props.mode === "describe" ? "without" : "with"} a description was skipped or
        done. Start over to see them again.
      </EmptyNote>
    );
  }
  return <BatchPrompt {...props} />;
}

/** The batch's prompt for the mode, for the copy button and for a plugin such as Hermes to send. */
function batchPrompt({ mode, batch, tags, photos }: TagDescriptionBatchProps): PromptToSend {
  const prompt =
    mode === "judge"
      ? () => tagJudgePrompt(batch, tags, photos)
      : () => tagDescriptionPrompt(batch, tags, photos, mode === "rewrite");
  return { feature: "Tag descriptions", prompt, disabled: false };
}

/** The copy button's words for the mode and the batch's size. */
function copyLabel(mode: DescriptionMode, size: number): string {
  const what = mode === "judge" ? "judging" : "description";
  return `Copy the ${what} prompt for ${count(size, "tag")}`;
}

/** The batch's tags, their prompt, and the answer box, for a batch with tags in it. */
function BatchPrompt(props: TagDescriptionBatchProps) {
  const { mode, batch, tags, save, onSaved } = props;
  const read = mode === "judge" ? readDescriptionJudgments : readTagDescriptions;
  const pasted = usePastedAnswer((answer) => read(answer, tags));
  const prompt = batchPrompt(props);
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-wrap gap-1.5 text-xs">
        {batch.map((tag) => (
          <li key={tag.id} className="bg-muted rounded px-1.5 py-0.5 font-mono">
            {tag.id}
          </li>
        ))}
      </ul>
      <CopyPromptButton
        label={copyLabel(mode, batch.length)}
        disabled={false}
        prompt={prompt.prompt}
      />
      <PasteAnswer pasted={pasted} label="Review the descriptions" send={prompt} />
      {pasted.answer && (
        <TagDescriptionReview
          key={pasted.reviews}
          read={pasted.answer}
          save={save}
          overwrite={mode !== "describe"}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
