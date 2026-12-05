import { CalendarIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { type ReactNode, useMemo } from "react";
import { FieldLabel } from "#components/field-label";
import { GenerateCaption } from "#components/generate-caption";
import { SocialPostDatePicker, usePostedPhotoFiles } from "#components/social-post-date-picker";
import { Button } from "#components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { Input } from "#components/ui/input";
import { Textarea } from "#components/ui/textarea";
import { usePlannedPostDays } from "#hooks/use-planned-post-days";
import { photoIdOf } from "#utils/photo-id";
import type { PlannedPostDays } from "#utils/plugin-manifest";
import { usedPostDays } from "#utils/social-post-dates";
import { type PostedPhotoFile } from "#utils/social-post-days";
import {
  type SocialPostDraft,
  newSocialPost,
  parseHashtags,
  platformLabel,
  type SocialPostStatus,
  socialPlatforms,
  statusLabels,
} from "#utils/social-posts";
import { cn } from "#utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

interface SocialPostsCardProps {
  value: SocialPostDraft[];
  onChange: (value: SocialPostDraft[]) => void;
  /** The photo file's path, so its own days aren't grayed out as another photo's. */
  path: string;
  /** Saving is underway, so changing them now would not change the file. */
  disabled: boolean;
  /** The photo's JSON as it's being edited, which Generate makes captions from. */
  photo: Record<string, unknown>;
}

/**
 * The photo's posts on social media, each with its platform, whether it's planned or scheduled, its
 * day, link, caption and hashtags, saved as the JSON's "socialPosts".
 */
export function SocialPostsCard({ value, onChange, path, disabled, photo }: SocialPostsCardProps) {
  const files = usePostedPhotoFiles();
  // The days switched-on plugins plan, such as the Instagram calendar's: this photo's are noted, and
  // other photos' grayed out on the date pickers.
  const planned = usePlannedPostDays();
  const update = (id: string, next: Partial<SocialPostDraft>) =>
    onChange(value.map((post) => (post.id === id ? { ...post, ...next } : post)));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Social media posts</CardTitle>
        <CardDescription>
          Where the photo is planned to post, or already scheduled or posted. Saving changes writes
          them over the JSON&apos;s <code>socialPosts</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <PlannedNotes planned={planned} photo={photo} />
        {value.length === 0 && <EmptyNote>No posts yet.</EmptyNote>}
        {value.map((post, index) => (
          <SocialPostFields
            key={post.id}
            post={post}
            number={index + 1}
            disabled={disabled}
            photo={photo}
            files={files}
            path={path}
            planned={planned}
            onChange={(next) => update(post.id, next)}
            onRemove={() => onChange(value.filter((p) => p.id !== post.id))}
          />
        ))}
        <Button
          variant="outline"
          className="self-start"
          disabled={disabled}
          onClick={() => onChange([...value, newSocialPost()])}
        >
          <PlusIcon />
          Add post
        </Button>
      </CardContent>
    </Card>
  );
}

/**
 * The days plugins plan the photo for, such as its day on the Instagram calendar, which are set
 * there rather than here.
 */
function PlannedNotes({
  planned,
  photo,
}: {
  planned: readonly PlannedPostDays[];
  photo: Record<string, unknown>;
}) {
  const id = photoIdOf({ data: photo });
  const notes = planned.flatMap(({ where, days }) => {
    const day = id === undefined ? undefined : days.get(id);
    return day ? [{ where, day }] : [];
  });
  return notes.map(({ where, day }) => (
    <p key={where} className="text-muted-foreground flex items-center gap-2 text-sm">
      <CalendarIcon className="size-4 shrink-0" />
      <span>
        On {where} for {day}.
      </span>
    </p>
  ));
}

interface SocialPostFieldsProps {
  post: SocialPostDraft;
  /** The post's place in the list, counted from 1, for its heading. */
  number: number;
  disabled: boolean;
  photo: Record<string, unknown>;
  /** Every photo file, for the days other photos already post on, grayed out on the date picker. */
  files: PostedPhotoFile[];
  /** The photo file's path, left out of those days. */
  path: string;
  /** The days plugins plan other photos for, grayed out too. */
  planned: readonly PlannedPostDays[];
  onChange: (next: Partial<SocialPostDraft>) => void;
  onRemove: () => void;
}

/** One post's fields, with a button to take it out of the list. */
function SocialPostFields({
  post,
  number,
  disabled,
  photo,
  files,
  path,
  planned,
  onChange,
  onRemove,
}: SocialPostFieldsProps) {
  const usedDays = useMemo(
    () => usedPostDays(files, post.platform, path, planned),
    [files, post.platform, path, planned],
  );
  const id = (field: string) => `${post.id}-${field}`;
  const input = (field: "url" | "hashtags") => ({
    id: id(field),
    value: post[field],
    disabled,
    onChange: (event: { target: { value: string } }) => onChange({ [field]: event.target.value }),
  });
  return (
    <div
      role="group"
      aria-labelledby={id("heading")}
      className="flex flex-col gap-4 rounded-md border p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <p id={id("heading")} className="text-sm font-medium">
          Post {number} · {platformLabel(post.platform)}
        </p>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={`Remove post ${number}`}
          disabled={disabled}
          onClick={onRemove}
        >
          <Trash2Icon />
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field id={id("platform")} label="Platform" help="Where it's posted.">
          <PlatformSelect
            id={id("platform")}
            value={post.platform}
            disabled={disabled}
            onChange={(platform) => onChange({ platform })}
          />
        </Field>
        <Field
          id={id("status")}
          label="Status"
          help="Planned while it still has to be put on the site; Scheduled once it's there, posted or scheduled on the site to post."
        >
          <StatusSelect
            id={id("status")}
            value={post.status}
            disabled={disabled}
            onChange={(status) => onChange({ status })}
          />
        </Field>
        <Field
          id={id("date")}
          label="Date"
          help="The day it's posted, or scheduled to post. Days other photos already post on, on the same platform, are grayed out. Saved as YYYY-MM-DD."
        >
          <SocialPostDatePicker
            id={id("date")}
            value={post.date}
            disabled={disabled}
            usedDays={usedDays}
            onChange={(date) => onChange({ date })}
          />
        </Field>
      </div>
      <Field id={id("url")} label="Link" help="The post's address, once it's up.">
        <Input type="url" placeholder="https://…" {...input("url")} />
      </Field>
      <Field
        id={id("caption")}
        label="Caption"
        help="The post's text. Generate writes it from a caption template and the photo's data."
      >
        <GenerateCaption
          post={post}
          photo={photo}
          disabled={disabled}
          onGenerate={(caption) => onChange({ caption })}
        />
        <Textarea
          id={id("caption")}
          rows={post.caption.includes("\n") ? 8 : 3}
          value={post.caption}
          disabled={disabled}
          onChange={(event) => onChange({ caption: event.target.value })}
        />
      </Field>
      <Field
        id={id("hashtags")}
        label="Hashtags"
        help="Separated by spaces or commas, with or without the #. Saved without it, such as streetphotography."
      >
        <Input placeholder="#streetphotography #nyc" {...input("hashtags")} />
        <HashtagCount typed={post.hashtags} />
      </Field>
    </div>
  );
}

/** How many hashtags the field holds, once it holds any. */
function HashtagCount({ typed }: { typed: string }) {
  const n = parseHashtags(typed).length;
  if (n === 0) return null;
  return <p className="text-muted-foreground text-xs">{count(n, "hashtag")}</p>;
}

interface FieldProps {
  id: string;
  label: string;
  help: string;
  children: ReactNode;
}

function Field({ id, label, help, children }: FieldProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <FieldLabel htmlFor={id} help={help}>
        {label}
      </FieldLabel>
      {children}
    </div>
  );
}

const SELECT_CLASSES = cn(
  "border-input dark:bg-input/30 h-9 w-full rounded-md border bg-transparent px-2 text-sm shadow-xs",
  "focus-visible:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px] disabled:opacity-50",
);

interface SelectProps<T extends string> {
  id: string;
  value: T;
  disabled: boolean;
  onChange: (value: T) => void;
}

/** The listed platforms, and the post's own when it's one that isn't listed, such as one typed in the JSON. */
function platformOptions(current: string) {
  const listed = socialPlatforms.some((platform) => platform.id === current);
  return listed ? socialPlatforms : [...socialPlatforms, { id: current, label: current }];
}

function PlatformSelect({ id, value, disabled, onChange }: SelectProps<string>) {
  return (
    <select
      id={id}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      className={SELECT_CLASSES}
    >
      {platformOptions(value).map((platform) => (
        <option key={platform.id} value={platform.id}>
          {platform.label}
        </option>
      ))}
    </select>
  );
}

function StatusSelect({ id, value, disabled, onChange }: SelectProps<SocialPostStatus>) {
  return (
    <select
      id={id}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as SocialPostStatus)}
      className={SELECT_CLASSES}
    >
      {(Object.keys(statusLabels) as SocialPostStatus[]).map((status) => (
        <option key={status} value={status}>
          {statusLabels[status]}
        </option>
      ))}
    </select>
  );
}
