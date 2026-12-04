import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ErrorNote } from "#components/error-note";
import { Button } from "#components/ui/button";
import { createGroupMutation, organizeQuery, withNewGroup } from "#queries/organize";
import { photosInFlightQuery } from "#queries/photos";
import { toggled } from "#utils/bulk-tags";
import { type TagDefinition, type TagToMake, tagsToMake } from "#utils/tag-prompt";
import { count } from "@servenup/shared/utils/words";

interface NewTagsProps {
  /** The new tags' IDs, in lowercase kebab-case. */
  names: string[];
  /** The LLM's definitions of the cultural terms among them, by ID, with any parent it suggests. */
  definitions: Record<string, TagDefinition>;
  /** The IDs of every tag there is, to say which suggested parents are new. */
  existing: ReadonlySet<string>;
  onCreated: (ids: string[]) => void;
  disabled: boolean;
}

/**
 * The names that aren't tags yet, each with the LLM's definition and the parent tag it suggests,
 * each of which can be left out, and a button that makes them: the definition becomes the tag's
 * description, and a suggested parent that isn't a tag yet is made too.
 */
export function NewTags({ names, definitions, existing, onCreated, disabled }: NewTagsProps) {
  const [chosen, setChosen] = useState(() => new Set(names));
  const [underParent, setUnderParent] = useState(() => new Set(names));
  const create = useCreateTags(onCreated);
  const busy = disabled || create.isPending;
  if (create.data) return <MadeLine ids={create.data} />;
  return (
    <div className="flex flex-col gap-2 rounded-md border p-3">
      <p>
        Not tags yet, written in lowercase kebab-case. Untick any you don&apos;t want, then make the
        rest:
      </p>
      <ul className="flex flex-col gap-1.5">
        {names.map((name) => (
          <NewTagRow
            key={name}
            name={name}
            definition={definitions[name]}
            parentIsNew={!existing.has(definitions[name]?.parent ?? "")}
            chosen={chosen.has(name)}
            underParent={underParent.has(name)}
            onToggle={() => setChosen(toggled(chosen, name))}
            onToggleParent={() => setUnderParent(toggled(underParent, name))}
            disabled={busy}
          />
        ))}
      </ul>
      <MakeButton
        count={chosen.size}
        disabled={busy}
        onClick={() =>
          create.mutate(
            tagsToMake(
              names.filter((name) => chosen.has(name)),
              definitions,
              underParent,
              existing,
            ),
          )
        }
      />
      <ErrorNote error={create.error} />
    </div>
  );
}

interface NewTagRowProps {
  name: string;
  definition?: TagDefinition;
  /** Whether the suggested parent isn't a tag yet, so making this one makes it too. */
  parentIsNew: boolean;
  chosen: boolean;
  underParent: boolean;
  onToggle: () => void;
  onToggleParent: () => void;
  disabled: boolean;
}

/** One new tag's checkbox and definition, and a checkbox for the parent the LLM suggests. */
function NewTagRow(props: NewTagRowProps) {
  const { name, definition, chosen, onToggle, disabled } = props;
  return (
    <li className="flex flex-col gap-0.5">
      <label className="flex items-start gap-1.5">
        <input
          type="checkbox"
          className="mt-1"
          checked={chosen}
          disabled={disabled}
          onChange={onToggle}
        />
        <span>
          {name}
          <span className="text-muted-foreground">{definitionText(definition)}</span>
        </span>
      </label>
      <ParentChoice {...props} />
    </li>
  );
}

/** ": what it means", after a new tag's name, or nothing when the LLM didn't define it. */
function definitionText(definition?: TagDefinition): string {
  return definition?.definition ? `: ${definition.definition}` : "";
}

/** Says a suggested parent will be made too, when it isn't a tag yet. */
function parentNote(parentIsNew: boolean): string {
  return parentIsNew ? ", which is made too" : "";
}

/** The checkbox that puts a new tag under the parent the LLM suggests, when it suggests one. */
function ParentChoice({
  definition,
  parentIsNew,
  chosen,
  underParent,
  onToggleParent,
  disabled,
}: NewTagRowProps) {
  if (!definition?.parent) return null;
  return (
    <label className="text-muted-foreground ml-6 flex items-center gap-1.5 text-xs">
      <input
        type="checkbox"
        checked={underParent}
        disabled={disabled || !chosen}
        onChange={onToggleParent}
      />
      Under <code className="text-foreground">{definition.parent}</code>
      {parentNote(parentIsNew)}
    </label>
  );
}

interface MakeButtonProps {
  /** How many new tags are ticked. */
  count: number;
  disabled: boolean;
  onClick: () => void;
}

/** Makes the ticked new tags. */
function MakeButton({ count: n, disabled, onClick }: MakeButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="self-start"
      disabled={disabled || n === 0}
      onClick={onClick}
    >
      {makeLabel(n)}
    </Button>
  );
}

/** What's left of the new tags once they're made: one line saying which were added. */
function MadeLine({ ids }: { ids: string[] }) {
  return <p className="text-muted-foreground">Made and added {ids.join(", ")}.</p>;
}

function makeLabel(tags: number): string {
  return `Make ${count(tags, "new tag")} and add ${tags === 1 ? "it" : "them"}`;
}

/**
 * Makes each tag, one at a time and parents first, as changes waiting for Commit, then adds the
 * ones meant for the photo.
 */
function useCreateTags(onCreated: (ids: string[]) => void) {
  const queryClient = useQueryClient();
  const createTag = useMutation(createGroupMutation("tags"));
  return useMutation({
    mutationFn: async (tags: TagToMake[]) => {
      for (const { id, description, parent } of tags) {
        const group = { id, name: id, description, parent };
        const result = await createTag.mutateAsync(group);
        // Named at once, so its chip shows as new rather than unknown until the list is read again.
        queryClient.setQueryData(organizeQuery.queryKey, (data) =>
          withNewGroup(data, "tags", { ...group, path: result.path, fileUrl: "", inFlight: true }),
        );
      }
      return tags.filter((tag) => tag.add).map((tag) => tag.id);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: organizeQuery.queryKey });
      void queryClient.invalidateQueries({ queryKey: photosInFlightQuery.queryKey });
    },
    onSuccess: onCreated,
  });
}
