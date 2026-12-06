import { createFileRoute } from "@tanstack/react-router";
import { AlbumSuggestionsCard } from "#routes/albums/suggestions/-components/AlbumSuggestionsCard";
import { albumsCrumbs } from "#utils/album-crumbs";
import { CardPage } from "@servenup/client-pipeline/src/components/update-data/card-page";

export const Route = createFileRoute("/albums/suggestions/")({
  component: AlbumSuggestionsPage,
  staticData: { crumbs: ({ children }) => children(albumsCrumbs({ title: "Album Suggestions" })) },
});

/** The Album Suggestions page, under Albums in the sidebar. */
function AlbumSuggestionsPage() {
  return (
    <CardPage
      title="Album Suggestions"
      description="Asks an LLM which albums photos without one belong in, then reviews them before they're saved."
    >
      <AlbumSuggestionsCard />
    </CardPage>
  );
}
