import type { DescriptionMode } from "#routes/tags/tools/-components/DescriptionMode";
import {
  type SaveDescriptions,
  TagDescriptionReview,
} from "#routes/tags/tools/-components/TagDescriptionReview";
import {
  readDescriptionJudgments,
  tagJudgePrompt,
} from "#routes/tags/tools/-utils/tag-description-judge";
import {
  readTagDescriptions,
  tagDescriptionPrompt,
} from "#routes/tags/tools/-utils/tag-description-prompt";
import { CopyPromptButton } from "@servenup/client-pipeline/src/components/bulk-tagging/pick-controls";
import {
  PasteAnswer,
  type PromptToSend,
} from "@servenup/client-pipeline/src/components/paste-answer";
import { usePastedAnswer } from "@servenup/client-pipeline/src/hooks/use-pasted-answer";
import type { Group } from "@servenup/client-pipeline/src/queries/organize";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";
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
