import type { ReactNode } from "react";
import { ErrorNote } from "#components/error-note";
import { LlmOffNote } from "#components/llm-gate";
import { Slot } from "#components/slot";
import { Button } from "#components/ui/button";
import { Spinner } from "#components/ui/spinner";
import { Textarea } from "#components/ui/textarea";
import { useLlmEnabled } from "#hooks/use-llm-enabled";
import type { PastedAnswer } from "#hooks/use-pasted-answer";
import { canReview } from "#utils/pasted-json";

/** The prompt an answer box answers, for a plugin that sends it to an LLM itself (Hermes). */
export interface PromptToSend {
  /** The page sending it, such as "Bulk tagging"; each page keeps its own conversation. */
  feature: string;
  /** Makes the prompt, only when it's sent. */
  prompt: () => string;
  /** True while the prompt can't be made yet, as when its copy button is disabled. */
  disabled: boolean;
}

interface PasteAnswerProps {
  /** The box's state, from `usePastedAnswer`. */
  pasted: PastedAnswer<unknown>;
  /** The review button's text, such as "Review the tags". */
  label: string;
  /** The box's placeholder, when it takes more than an LLM's JSON answer, such as a file. */
  placeholder?: string;
  /** True while what the review needs is still loading. */
  disabled?: boolean;
  /** More buttons beside the review button, such as one that loads a file into the box. */
  children?: ReactNode;
  /** The prompt this box answers, so a plugin can send it and fill the box with the answer. */
  send?: PromptToSend;
  /**
   * True for a box that takes more than an LLM's answer, such as Lightroom Albums' exported file, so
   * it stays while the LLM features are off; every other box is then only a note saying they're off.
   */
  notOnlyLlm?: boolean;
}

/**
 * The box to paste an LLM's JSON answer into, the button that reviews it, and why the last review
 * couldn't read it. Every answer box is this, with its state from `usePastedAnswer`; the review
 * goes under it, keyed by `pasted.reviews`. While the LLM features are off it's only a note saying
 * so, so an answer box on any page, the host's or a plugin's, follows the switch on its own.
 */
export function PasteAnswer({ notOnlyLlm, ...props }: PasteAnswerProps) {
  if (!useLlmEnabled() && !notOnlyLlm) return <LlmOffNote />;
  return <AnswerBox {...props} />;
}

/** The answer box itself: the text area, the review button and why the last review failed. */
function AnswerBox({
  pasted,
  label,
  placeholder,
  disabled,
  children,
  send,
}: Omit<PasteAnswerProps, "notOnlyLlm">) {
  const { typed, setTyped, pending, review, error } = pasted;
  return (
    <>
      <SendSlot send={send} onAnswer={setTyped} />
      <Textarea
        aria-label="The LLM's answer"
        placeholder={placeholder ?? "Paste the LLM's JSON answer here"}
        className="min-h-32 font-mono text-xs"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={!canReview(typed, pending || disabled === true)}
          onClick={review}
        >
          {pending && <Spinner />}
          {label}
        </Button>
        {children}
      </div>
      <ErrorNote error={error} />
    </>
  );
}

/** What plugins add to send the box's prompt, such as Send to Hermes; nothing without a prompt. */
function SendSlot({ send, onAnswer }: { send?: PromptToSend; onAnswer: (answer: string) => void }) {
  return send ? <Slot id="paste-answer.send" {...send} onAnswer={onAnswer} /> : null;
}

interface UnknownPhotosProps {
  /** The names in the answer that aren't any photo's. */
  names: string[];
  /** The photos in the answer that weren't picked, which the review shows too. */
  others?: { name: string }[];
  /** What the answer gives each photo, such as "tags". */
  noun: string;
}

/** The names as a list in quotes, such as “a”, “b”. */
function quoted(names: string[]): string {
  return names.map((name) => `“${name}”`).join(", ");
}

/**
 * Says which photos the answer names that weren't picked, which the review shows after the picked
 * ones, and which names it skipped because they aren't any photo's. Every review of a pasted
 * answer lists its leftover photo names with this.
 */
export function UnknownPhotos({ names, others = [], noun }: UnknownPhotosProps) {
  if (names.length === 0 && others.length === 0) return null;
  return (
    <div className="text-muted-foreground flex flex-col gap-1">
      <OtherPhotos names={others.map((photo) => photo.name)} noun={noun} />
      <SkippedPhotos names={names} noun={noun} />
    </div>
  );
}

/** Says the review also shows the answer's photos that weren't picked, when there are any. */
function OtherPhotos({ names, noun }: { names: string[]; noun: string }) {
  if (names.length === 0) return null;
  const were = names.length === 1 ? "wasn’t" : "weren’t";
  return (
    <p>
      Also showing the answer&apos;s {noun} for {quoted(names)}, which {were} picked.
    </p>
  );
}

/** Says which names in the answer were skipped because they aren't photos, when there are any. */
function SkippedPhotos({ names, noun }: { names: string[]; noun: string }) {
  if (names.length === 0) return null;
  const what = names.length === 1 ? "isn’t a photo" : "aren’t photos";
  return (
    <p>
      Skipped the answer&apos;s {noun} for {quoted(names)}, which {what}.
    </p>
  );
}
