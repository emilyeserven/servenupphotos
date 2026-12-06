import { useQuery } from "@tanstack/react-query";
import { DownloadIcon } from "lucide-react";
import { LibraryAnswer, useFilteredNames } from "#components/LibraryAnswer";
import { type TagLibraryExport, tagLibraryQuery } from "#queries/tag-library";
import { tagLibraryJson, tagLibraryPrompt } from "#utils/tag-library-prompt";
import { CopyPromptButton } from "@servenup/client-pipeline/src/components/bulk-tagging/pick-controls";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import type { PromptToSend } from "@servenup/client-pipeline/src/components/paste-answer";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { downloadFile } from "@servenup/client-pipeline/src/utils/album-layout-editor";
import { count } from "@servenup/shared/utils/words";

/**
 * Tag library: reads every tag and every photo with its tags, copies them into one prompt (or
 * downloads them as JSON) for an LLM to overhaul the whole library, and reads its JSON answer back
 * into a review of every change before it's saved, waiting for Commit.
 */
export function TagLibraryCard() {
  const library = useQuery(tagLibraryQuery);
  const prompt = useLibraryPrompt(library.data);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tag library</CardTitle>
        <LibraryDescription minPhotos={library.data?.minPhotos} />
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <LibraryStatus pending={library.isPending} error={library.error} data={library.data} />
        {library.data && <LibraryButtons data={library.data} prompt={prompt} />}
        <LibraryAnswer send={prompt} />
      </CardContent>
    </Card>
  );
}

/** What the Tag library does, keeping each tag to at least minPhotos photos. */
function LibraryDescription({ minPhotos = 3 }: { minPhotos?: number }) {
  return (
    <CardDescription>
      Copy every tag and every photo with its tags into a chat with an LLM, which suggests new tags,
      renames, merges, removals, new parents, descriptions and each photo&apos;s tag changes,
      keeping every tag to at least {minPhotos} photos and writing a private note on the photos when
      a tag goes or isn&apos;t made. Paste its JSON answer back and review the changes before
      they&apos;re saved, waiting for Commit.
    </CardDescription>
  );
}

interface LibraryStatusProps {
  pending: boolean;
  error: Error | null;
  data: TagLibraryExport | undefined;
}

/** What the read found: how many tags and photos, and the files it couldn't read. */
function LibraryStatus({ pending, error, data }: LibraryStatusProps) {
  return (
    <QueryResult
      query={{ isPending: pending, error, data }}
      pendingLabel="Reading every tag and photo…"
    >
      {(read) => <LibraryCounts data={read} />}
    </QueryResult>
  );
}

/** How many tags and photos were read, and the files that couldn't be. */
function LibraryCounts({ data }: { data: TagLibraryExport }) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p>
        {count(data.tags.length, "tag")} and {count(data.photos.length, "photo")}, as the next
        Commit will have them.
      </p>
      {data.unreadable.length > 0 && (
        <ErrorNote error={`Left out, since they couldn't be read: ${data.unreadable.join(", ")}`} />
      )}
    </div>
  );
}

/** The prompt with the whole library, once the library and the names the site filters by are read. */
function useLibraryPrompt(data: TagLibraryExport | undefined): PromptToSend {
  const { ready, filtered } = useFilteredNames();
  return {
    feature: "Tag library",
    prompt: () => (data ? tagLibraryPrompt(data, filtered()) : ""),
    disabled: !ready || !data,
  };
}

interface LibraryButtonsProps {
  data: TagLibraryExport;
  prompt: PromptToSend;
}

/** Copies the prompt with the whole library, or downloads the library as JSON. */
function LibraryButtons({ data, prompt }: LibraryButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <CopyPromptButton
        label="Copy the library prompt"
        disabled={prompt.disabled}
        prompt={prompt.prompt}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => downloadFile("tag-library.json", tagLibraryJson(data))}
      >
        <DownloadIcon />
        Download the library JSON
      </Button>
    </div>
  );
}
