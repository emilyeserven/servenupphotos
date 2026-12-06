import { LibraryAnswer, useFilteredNames } from "#components/LibraryAnswer";
import type { TagLibraryExport } from "#queries/tag-library";
import { type SmallTag, smallTagsPrompt } from "#routes/tags/small-tags/-utils/small-tags";
import { CopyPromptButton } from "@servenup/client-pipeline/src/components/bulk-tagging/pick-controls";
import type { PromptToSend } from "@servenup/client-pipeline/src/components/paste-answer";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { count } from "@servenup/shared/utils/words";

interface AskLlmCardProps {
  library: TagLibraryExport;
  small: SmallTag[];
}

/**
 * Copies a prompt asking an LLM to fix only the small tags, with the whole library for context,
 * and reads its JSON answer back into the Tag library's review before it's saved.
 */
export function AskLlmCard({ library, small }: AskLlmCardProps) {
  const { ready, filtered } = useFilteredNames();
  const prompt: PromptToSend = {
    feature: "Small tags",
    prompt: () => smallTagsPrompt(library, small, filtered()),
    disabled: !ready || small.length === 0,
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ask an LLM</CardTitle>
        <CardDescription>
          Copy every small tag with its photos, and the whole tag library for context, into a chat
          with an LLM. It answers with tags to add to more photos, merges, renames and removals
          (with a note on the photos), in the Tag library&apos;s JSON. Paste it back to review each
          change before it&apos;s saved.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <CopyPromptButton
          label={`Copy the prompt for ${count(small.length, "small tag")}`}
          disabled={prompt.disabled}
          prompt={prompt.prompt}
        />
        <LibraryAnswer send={prompt} />
      </CardContent>
    </Card>
  );
}
