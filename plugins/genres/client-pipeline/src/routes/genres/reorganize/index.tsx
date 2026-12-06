import { createFileRoute } from "@tanstack/react-router";
import { ReorganizeGenresCard } from "#routes/genres/reorganize/-components/ReorganizeGenresCard";
import { genresCrumbs } from "#utils/genre-crumbs";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";

export const Route = createFileRoute("/genres/reorganize/")({
  component: ReorganizeGenresPage,
  staticData: { crumbs: ({ children }) => children(genresCrumbs({ title: "Reorganize Genres" })) },
});

/** The Reorganize Genres page, under Genres in the sidebar. */
function ReorganizeGenresPage() {
  return (
    <Page
      title="Reorganize Genres"
      description="Renames, reorders and nests the photographic genres, with subgenres under a broader genre."
      wide
    >
      <GitHubGate>{() => <ReorganizeGenresCard />}</GitHubGate>
    </Page>
  );
}
