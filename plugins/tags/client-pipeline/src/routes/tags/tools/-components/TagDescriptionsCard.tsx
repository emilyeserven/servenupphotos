import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  type DescriptionMode,
  DescriptionModePicker,
  modeTags,
} from "#routes/tags/tools/-components/DescriptionMode";
import { TagDescriptionBatch } from "#routes/tags/tools/-components/TagDescriptionBatch";
import {
  type SaveDescriptions,
  useSaveDescriptions,
} from "#routes/tags/tools/-components/TagDescriptionReview";
import {
  bulkTagCount,
  PickCount,
} from "@servenup/client-pipeline/src/components/bulk-tagging/pick-count";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { ReadingNote } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { CommitSuccess } from "@servenup/client-pipeline/src/components/update-data-shared";
import { type Group, organizeQuery } from "@servenup/client-pipeline/src/queries/organize";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { currentPhotos } from "@servenup/client-pipeline/src/utils/group-photos";
import { count } from "@servenup/shared/utils/words";

/** How many tags a batch has until another number is chosen. */
const defaultBatchSize = 25;

/**
 * Tag descriptions: takes a batch of the tags without a description (25 at first, up to 50),
 * copies one prompt asking an LLM to describe them, and reads its JSON answer back into a review of
 * the descriptions before they're saved, waiting for Commit. It can take a batch of the tags with
 * a description instead, to rewrite them, or to judge them and replace the ones that aren't good.
 */
export function TagDescriptionsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tag descriptions</CardTitle>
        <CardDescription>
          Takes a batch of the tags without a description, up to 50 at a time. Copy one prompt for
          all of them into a chat with an LLM, with what their photos say about each, paste its JSON
          answer back, and review the descriptions before they&apos;re saved, waiting for Commit.
          Rewrite and Judge take the tags that have a description instead: Rewrite asks for new ones
          to replace them, and Judge asks which aren&apos;t good and for new ones for those.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <TagDescriptionsBody />
      </CardContent>
    </Card>
  );
}

/** How many tags have no description, the batch to describe, and what the last save did. */
function TagDescriptionsBody() {
  const organize = useQuery(organizeQuery);
  const save = useSaveDescriptions();
  const [mode, setMode] = useState<DescriptionMode>("describe");
  const tags = organize.data?.tags ?? [];
  return (
    <>
      <TagCounts loading={organize.isPending} error={organize.error} tags={tags} />
      <DescriptionModePicker value={mode} onChange={setMode} />
      <BatchPicker key={mode} mode={mode} tags={tags} save={save} />
      {save.data && (
        <CommitSuccess result={save.data}>Described {count(save.data.files, "tag")}</CommitSuccess>
      )}
    </>
  );
}

interface TagCountsProps {
  loading: boolean;
  error: Error | null;
  tags: Group[];
}

/** How many of the tags have no description, or why the tags can't be read. */
function TagCounts({ loading, error, tags }: TagCountsProps) {
  if (error) return <ErrorNote error={error} />;
  if (loading) return <ReadingNote label="Reading the tags…" />;
  const missing = modeTags("describe", tags, new Set()).length;
  return (
    <p className="text-muted-foreground text-sm">
      {missing === 0
        ? `All ${count(tags.length, "tag")} have a description.`
        : `${missing} of ${count(tags.length, "tag")} have no description yet.`}
    </p>
  );
}

/** The photos ALLPHOTOS.json lists, with the changes waiting for Commit; none until it's read. */
function combinedPhotos(data: CombinedData | undefined) {
  return data ? (currentPhotos(data)?.photos ?? []) : [];
}

interface BatchPickerProps {
  mode: DescriptionMode;
  tags: Group[];
  save: SaveDescriptions;
}

/**
 * The batch size and skip buttons, then the batch: the first tags without a description (or with
 * one, to rewrite or judge), by ID, leaving out the skipped ones. Hidden when no tag fits the
 * mode. A rewritten or judged batch counts as done once saved, so the next batch moves on.
 */
function BatchPicker({ mode, tags, save }: BatchPickerProps) {
  const combined = useCombinedData();
  const [size, setSize] = useState(String(defaultBatchSize));
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  const remaining = modeTags(mode, tags, skipped);
  const batch = remaining.slice(0, bulkTagCount(size, defaultBatchSize));
  const skipBatch = () => setSkipped(new Set([...skipped, ...batch.map((tag) => tag.id)]));
  if (modeTags(mode, tags, new Set()).length === 0) return null;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <PickCount
          label="Tags per batch"
          fallback={defaultBatchSize}
          value={size}
          disabled={save.isPending}
          onChange={setSize}
        />
        <SkipButtons
          size={batch.length}
          skipped={skipped.size}
          onSkip={skipBatch}
          onRestart={() => setSkipped(new Set())}
        />
      </div>
      <TagDescriptionBatch
        key={batch.map((tag) => tag.id).join(",")}
        mode={mode}
        batch={batch}
        tags={tags}
        photos={combinedPhotos(combined.data)}
        save={save}
        onSaved={mode === "describe" ? undefined : skipBatch}
      />
    </>
  );
}

interface SkipButtonsProps {
  /** How many tags the batch has. */
  size: number;
  /** How many tags were skipped so far. */
  skipped: number;
  onSkip: () => void;
  onRestart: () => void;
}

/** Skips the batch's tags for the next ones, or brings back every skipped tag. */
function SkipButtons({ size, skipped, onSkip, onRestart }: SkipButtonsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="outline" disabled={size === 0} onClick={onSkip}>
        {size === 1 ? "Skip this tag" : `Skip these ${size}`}
      </Button>
      {skipped > 0 && (
        <Button type="button" variant="ghost" onClick={onRestart}>
          Start over
        </Button>
      )}
    </div>
  );
}
