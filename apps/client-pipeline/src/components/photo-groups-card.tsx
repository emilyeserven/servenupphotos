import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TriangleAlertIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ErrorNote } from "#components/error-note";
import { useTagPaste } from "#components/pasted-tags";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { Combobox, type ComboboxOption } from "#components/ui/combobox";
import {
  type Group,
  type GroupKind,
  type OrganizeResponse,
  type PhotoGroups,
  albumAncestry,
  albumTree,
  createGroupMutation,
  groupLabel,
  favoritesFirst,
  groupName,
  organizeQuery,
  withNewGroup,
} from "#queries/organize";
import { photosInFlightQuery } from "#queries/photos";
import { validateGroupName } from "#utils/group-name";
import { groupId } from "@servenup/shared/utils/entry-ids";

/** Where an album sits, such as “In Asia › Korea”, or undefined for a top-level one. */
function albumPlace(albums: Group[], album: Group, lead = "In"): string | undefined {
  const parents = albumAncestry(albums, album.id).slice(0, -1);
  return parents.length > 0 ? `${lead} ${parents.map(groupLabel).join(" › ")}` : undefined;
}

/** groups as options to choose from, leaving out ones that couldn't be read or are in `exclude`. */
function groupOptions(
  kind: GroupKind,
  groups: Group[],
  exclude: ReadonlySet<string> = new Set(),
): ComboboxOption[] {
  // Favorite tags come first, so they're at the top of the Tags field's list, and each subgenre
  // comes right after its genre.
  const ordered = kind === "genres" ? albumTree(groups).map((row) => row.group) : groups;
  return favoritesFirst(ordered)
    .filter((group) => !group.error && !exclude.has(group.id))
    .map((group) => ({
      value: group.id,
      label: groupLabel(group),
      detail: optionDetail(kind, groups, group),
      fresh: waitingForCommit(group),
    }));
}

/**
 * The line under an option: where an album sits, the genres a subgenre is under, or "★ Favorite"
 * for a favorite tag.
 */
function optionDetail(kind: GroupKind, groups: Group[], group: Group): string | undefined {
  if (kind === "albums") return albumPlace(groups, group);
  if (kind === "genres") return albumPlace(groups, group, "Under");
  return group.favorite ? "★ Favorite" : undefined;
}

/** Whether the group's file is only a change waiting for Commit, with no page on GitHub yet. */
function waitingForCommit(group: Group): boolean {
  return group.inFlight && !group.fileUrl;
}

interface GroupComboboxProps {
  id: string;
  kind: GroupKind;
  value: string[];
  onChange: (value: string[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  /** Albums, tags or genres that can't be chosen, such as an album's own sub-albums for its parent. */
  exclude?: ReadonlySet<string>;
  placeholder?: string;
  "aria-describedby"?: string;
  /** A small button inside the field, left of its caret, such as the Tags field's prompt button. */
  action?: ReactNode;
  /** Offers what's typed as a new album, tag or genre; see the Combobox's `createLabel`. */
  createLabel?: (text: string) => string;
  onCreate?: (text: string) => void;
}

/** A combobox of every album, tag or genre, read once with the Organize pages' query. */
export function GroupCombobox({
  kind,
  exclude,
  disabled,
  placeholder,
  multiple = true,
  ...props
}: GroupComboboxProps) {
  const organize = useQuery(organizeQuery);
  return (
    <Combobox
      {...props}
      multiple={multiple}
      options={organize.data ? groupOptions(kind, organize.data[kind], exclude) : []}
      disabled={disabled || !organize.data}
      placeholder={groupPlaceholder(kind, organize.isPending, multiple, placeholder)}
      emptyText={emptyText(organize.data, kind)}
      unknownLabel={(id) => `${id}, which isn't ${ONE[kind]}`}
    />
  );
}

/** One album, tag or genre, as a placeholder or message says it. */
const ONE: Record<GroupKind, string> = { albums: "an album", tags: "a tag", genres: "a genre" };

function groupPlaceholder(
  kind: GroupKind,
  pending: boolean,
  multiple: boolean,
  placeholder?: string,
): string {
  if (pending) return `Reading ${kind}…`;
  if (placeholder) return placeholder;
  return `Choose ${multiple ? kind : ONE[kind]}`;
}

function emptyText(data: OrganizeResponse | undefined, kind: GroupKind): string {
  return data?.[kind].length === 0 ? `There are no ${kind} yet.` : "Nothing matches.";
}

interface PhotoGroupFieldsProps {
  /** Keeps the fields' ids apart when a page shows more than one set. */
  idPrefix: string;
  value: PhotoGroups;
  onChange: (value: PhotoGroups) => void;
  disabled?: boolean;
  /** An extra warning about albums, such as photos already being in one. */
  albumWarning?: ReactNode;
  /** The Tags field's sparkle button, which copies a tag prompt, when the photo has one. */
  tagPrompt?: ReactNode;
}

/** The album, tag and genre comboboxes, warning when a photo would be in more than one album. */
export function PhotoGroupFields({
  idPrefix,
  value,
  onChange,
  disabled,
  albumWarning,
  tagPrompt,
}: PhotoGroupFieldsProps) {
  const organize = useQuery(organizeQuery);
  const albumsId = `${idPrefix}-albums`;
  return (
    <div className="flex flex-col gap-4">
      <ErrorNote error={organize.error} />
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={albumsId} kind="albums" />
        <GroupCombobox
          id={albumsId}
          kind="albums"
          value={value.albums}
          disabled={disabled}
          aria-describedby={`${albumsId}-hint`}
          onChange={(albums) => onChange({ ...value, albums })}
        />
        <AlbumHint id={`${albumsId}-hint`} count={value.albums.length} warning={albumWarning} />
      </div>
      <TagsField
        id={`${idPrefix}-tags`}
        value={value.tags}
        disabled={disabled}
        action={tagPrompt}
        onChange={(tags) => onChange({ ...value, tags })}
      />
      <GenreField
        id={`${idPrefix}-genres`}
        value={value.genres}
        disabled={disabled}
        onChange={(genres) => onChange({ ...value, genres })}
      />
    </div>
  );
}

interface GenreFieldProps {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}

/**
 * The Photographic genres combobox, which also makes a new genre from a name that isn't one yet,
 * saving it as a change waiting for Commit and choosing it for the photo.
 */
function GenreField({ id, value, onChange, disabled }: GenreFieldProps) {
  const newGenre = useNewGroup("genres", (genre) => onChange([...value, genre]));
  const hintId = `${id}-hint`;
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id} kind="genres" />
      <GroupCombobox
        id={id}
        kind="genres"
        value={value}
        disabled={disabled || newGenre.pending}
        aria-describedby={hintId}
        onChange={onChange}
        createLabel={(text) => `Make “${text.trim()}” a new genre`}
        onCreate={newGenre.make}
      />
      <NewGroupHint id={hintId} pending={newGenre.pending} problem={newGenre.problem} />
    </div>
  );
}

/** Saving a new genre, or why it couldn't be made. */
function NewGroupHint({
  id,
  pending,
  problem,
}: {
  id: string;
  pending: boolean;
  problem?: string;
}) {
  return (
    <div id={id} aria-live="polite" className="text-sm">
      {pending && <p className="text-muted-foreground">Saving the new genre…</p>}
      <ErrorNote error={problem} />
    </div>
  );
}

/**
 * Makes a new album, tag or genre from a typed name, after checking no album, tag or genre has
 * that name or the ID made from it, then calls `onCreated` with its ID.
 */
function useNewGroup(kind: GroupKind, onCreated: (id: string) => void) {
  const queryClient = useQueryClient();
  const organize = useQuery(organizeQuery);
  const [invalid, setInvalid] = useState<string>();
  const create = useMutation({
    ...createGroupMutation(kind),
    onSuccess: (result, group) => {
      queryClient.setQueryData(organizeQuery.queryKey, (data) =>
        withNewGroup(data, kind, { ...group, path: result.path, fileUrl: "", inFlight: true }),
      );
      onCreated(group.id);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: organizeQuery.queryKey });
      void queryClient.invalidateQueries({ queryKey: photosInFlightQuery.queryKey });
    },
  });
  const make = (text: string) => {
    const reason = validateGroupName(organize.data, text);
    setInvalid(reason);
    if (!reason) create.mutate({ id: groupId(text), name: groupName(kind, text), description: "" });
  };
  return { make, pending: create.isPending, problem: invalid ?? create.error?.message };
}

interface TagsFieldProps {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  action?: ReactNode;
}

/**
 * The tags combobox, which also takes a pasted comma-separated list, such as an LLM's answer to the
 * tag prompt, adding the tags it names and offering to make the ones that aren't tags yet.
 */
function TagsField({ id, value, onChange, disabled, action }: TagsFieldProps) {
  const paste = useTagPaste(value, onChange, disabled);
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id} kind="tags" />
      <div onPaste={paste.onPaste}>
        <GroupCombobox
          id={id}
          kind="tags"
          value={value}
          disabled={disabled}
          aria-describedby={`${id}-hint`}
          action={action}
          onChange={onChange}
        />
      </div>
      <p id={`${id}-hint`} className="text-muted-foreground text-sm">
        Paste a comma-separated list to add several at once.
      </p>
      {paste.summary}
    </div>
  );
}

/** How many albums to choose, or warnings when a photo would be in more than one. */
function AlbumHint({ id, count, warning }: { id: string; count: number; warning?: ReactNode }) {
  return (
    <div id={id} className="flex flex-col gap-1 text-sm">
      {count > 1 && (
        <Warning>
          Photos are best kept in one album. To group albums together, give them a parent album
          instead.
        </Warning>
      )}
      {warning}
      {count <= 1 && !warning && (
        <p className="text-muted-foreground">Usually one: the most specific album that fits.</p>
      )}
    </div>
  );
}

/** Each kind's field label. */
const LABELS: Record<GroupKind, string> = {
  albums: "Albums",
  tags: "Tags",
  genres: "Photographic genres",
};

function FieldLabel({ htmlFor, kind }: { htmlFor: string; kind: GroupKind }) {
  return (
    <label htmlFor={htmlFor} className="text-sm font-medium">
      {LABELS[kind]}
    </label>
  );
}

/** An amber line with a warning icon, for a choice that's allowed but discouraged. */
export function Warning({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

interface PhotoGroupsCardProps {
  value: PhotoGroups;
  onChange: (value: PhotoGroups) => void;
  /** What happens to the albums, tags and genres when they're saved. */
  description: string;
  disabled: boolean;
  /** The Tags field's sparkle button, which copies a tag prompt, when the photo has one. */
  tagPrompt?: ReactNode;
}

/** The photo's albums, tags and genres, saved as the IDs in its JSON's "albums", "tags" and "genres". */
export function PhotoGroupsCard({
  value,
  onChange,
  description,
  disabled,
  tagPrompt,
}: PhotoGroupsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Albums, tags and genres</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <PhotoGroupFields
          idPrefix="photo"
          value={value}
          onChange={onChange}
          disabled={disabled}
          tagPrompt={tagPrompt}
        />
      </CardContent>
    </Card>
  );
}
