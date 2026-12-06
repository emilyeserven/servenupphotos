import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Suggestions } from "#routes/tags/tools/-components/DescriptionSuggestions";
import type {
  TagDescriptionAnswer,
  TagDescriptionsRead,
} from "#routes/tags/tools/-utils/tag-description-prompt";
import { Textarea } from "@servenup/client-pipeline/src/components/ui/textarea";
import { SaveButton } from "@servenup/client-pipeline/src/components/update-data-shared";
import {
  organizeQuery,
  setTagDescriptionsMutation,
} from "@servenup/client-pipeline/src/queries/organize";
import { count } from "@servenup/shared/utils/words";

/** Saves the reviewed descriptions, then reads the tags again so the next batch leaves them out. */
export function useSaveDescriptions() {
  const queryClient = useQueryClient();
  return useMutation({
    ...setTagDescriptionsMutation,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: organizeQuery.queryKey }),
  });
}

/** The mutation that saves descriptions, shared by the card and the review inside its batch. */
export type SaveDescriptions = ReturnType<typeof useSaveDescriptions>;

interface TagDescriptionReviewProps {
  read: TagDescriptionsRead;
  save: SaveDescriptions;
  /** True when the tags were picked to replace their descriptions, so those start ticked too. */
  overwrite?: boolean;
  /** Runs once the ticked descriptions are saved. */
  onSaved?: () => void;
}

/** The tags that start ticked: each with a description to save, and without one already unless overwriting. */
function startTicked(read: TagDescriptionsRead, overwrite: boolean): ReadonlySet<string> {
  const ready = read.found.filter((tag) => tag.description && (overwrite || !tag.current));
  return new Set(ready.map((tag) => tag.id));
}

/** The ticked descriptions, by tag ID, leaving out any that were emptied. */
function ticked(texts: Record<string, string>, chosen: ReadonlySet<string>) {
  return Object.fromEntries(
    Object.entries(texts)
      .map(([id, text]) => [id, text.trim()] as const)
      .filter(([id, text]) => chosen.has(id) && text !== ""),
  );
}

/**
 * The review of the LLM's answer: each tag it describes with its description, which can be edited
 * or unticked, then a button that saves the rest. A tag that has a description already starts
 * unticked, showing the one it has, unless `overwrite`. A judged answer also lists the tags whose
 * descriptions are good, and shows why each other one isn't, with its suggestions to pick from.
 */
export function TagDescriptionReview({
  read,
  save,
  overwrite = false,
  onSaved,
}: TagDescriptionReviewProps) {
  const [texts, setTexts] = useState(() =>
    Object.fromEntries(read.found.map((tag) => [tag.id, tag.description])),
  );
  const [chosen, setChosen] = useState(() => startTicked(read, overwrite));
  const descriptions = ticked(texts, chosen);
  const saving = Object.keys(descriptions).length;
  const busy = save.isPending;
  const toggle = (id: string) => {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  };
  return (
    <div className="flex flex-col gap-4 border-t pt-6 text-sm">
      <UnknownTags names={read.unknown} />
      <GoodDescriptions ids={read.good} />
      {read.found.length === 0 && !read.good?.length && (
        <p className="text-muted-foreground">The answer doesn&apos;t describe any of the tags.</p>
      )}
      <ul className="flex flex-col gap-3">
        {read.found.map((tag) => (
          <DescriptionRow
            key={tag.id}
            tag={tag}
            text={texts[tag.id] ?? ""}
            checked={chosen.has(tag.id)}
            disabled={busy}
            onToggle={() => toggle(tag.id)}
            onEdit={(text) => setTexts({ ...texts, [tag.id]: text })}
          />
        ))}
      </ul>
      <SaveButton
        label={`Save ${count(saving, "description")}`}
        disabled={saving === 0}
        pending={busy}
        error={save.error}
        onClick={() => save.mutate(descriptions, { onSuccess: onSaved })}
      />
    </div>
  );
}

/** Lists the tags whose descriptions the answer judged good, when it judged any. */
function GoodDescriptions({ ids = [] }: { ids?: string[] }) {
  if (ids.length === 0) return null;
  return (
    <p className="text-muted-foreground">
      {count(ids.length, "description")} judged good, so left as they are:{" "}
      {ids.map((id) => `“${id}”`).join(", ")}.
    </p>
  );
}

/** Says which names in the answer aren't tags, when it has any. */
function UnknownTags({ names }: { names: string[] }) {
  if (names.length === 0) return null;
  return (
    <p className="text-muted-foreground">
      Left out the answer&apos;s descriptions for {names.map((name) => `“${name}”`).join(", ")},
      which {names.length === 1 ? "isn’t a tag" : "aren’t tags"}.
    </p>
  );
}

/** The description the tag has now, and why the answer judged it not good, when it says. */
function RowNotes({ tag }: { tag: TagDescriptionAnswer }) {
  return (
    <>
      {tag.current && <p className="text-muted-foreground text-xs">Has “{tag.current}” already.</p>}
      {tag.reason && <p className="text-xs">Not good: {tag.reason}</p>}
    </>
  );
}

interface DescriptionRowProps {
  tag: TagDescriptionAnswer;
  text: string;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
  onEdit: (text: string) => void;
}

/** One tag's checkbox and its description to edit, with the one it has now when it has one. */
function DescriptionRow({ tag, text, checked, disabled, onToggle, onEdit }: DescriptionRowProps) {
  return (
    <li className="flex flex-col gap-1.5 rounded-md border p-3">
      <label className="flex items-center gap-1.5">
        <input type="checkbox" checked={checked} disabled={disabled} onChange={onToggle} />
        <code>{tag.id}</code>
      </label>
      <RowNotes tag={tag} />
      <Suggestions
        suggestions={tag.suggestions}
        text={text}
        disabled={disabled || !checked}
        onPick={onEdit}
      />
      <Textarea
        aria-label={`Description of ${tag.id}`}
        className="min-h-0 text-sm"
        rows={2}
        value={text}
        disabled={disabled || !checked}
        onChange={(event) => onEdit(event.target.value)}
      />
    </li>
  );
}
