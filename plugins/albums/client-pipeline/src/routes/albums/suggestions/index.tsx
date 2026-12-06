import { createFileRoute } from "@tanstack/react-router";
import { AlbumSuggestionsCard } from "#routes/albums/suggestions/-components/AlbumSuggestionsCard";
import { albumsCrumbs } from "#utils/album-crumbs";
import { LlmPage } from "@servenup/client-pipeline/src/components/llm-gate";
import { CardPage } from "@servenup/client-pipeline/src/components/update-data/card-page";

export const Route = createFileRoute("/albums/suggestions/")({
  component: AlbumSuggestionsPage,
  staticData: { crumbs: ({ children }) => children(albumsCrumbs({ title: "Album Suggestions" })) },
});

/** The Album Suggestions page, under Albums in the sidebar: an LLM feature, so only a note while they're off. */
function AlbumSuggestionsPage() {
  return (
    <CardPage
      title="Album Suggestions"
      description="Asks an LLM which albums photos without one belong in, then reviews them before they're saved."
    >
      <LlmPage>
        <AlbumSuggestionsCard />
      </LlmPage>
    </CardPage>
  );
}
