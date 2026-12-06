import { createFileRoute } from "@tanstack/react-router";
import { GenreSuggestionsCard } from "#routes/genres/suggestions/-components/GenreSuggestionsCard";
import { genresCrumbs } from "#utils/genre-crumbs";
import { LlmPage } from "@servenup/client-pipeline/src/components/llm-gate";
import { CardPage } from "@servenup/client-pipeline/src/components/update-data/card-page";

export const Route = createFileRoute("/genres/suggestions/")({
  component: GenreSuggestionsPage,
  staticData: { crumbs: ({ children }) => children(genresCrumbs({ title: "Genre Suggestions" })) },
});

/** The Genre Suggestions page, under Genres in the sidebar: an LLM feature, so only a note while they're off. */
function GenreSuggestionsPage() {
  return (
    <CardPage
      title="Genre Suggestions"
      description="Asks an LLM which genres fit photos without any, or looks again at the genres photos have and suggests subgenres, then reviews them before they're saved."
    >
      <LlmPage>
        <GenreSuggestionsCard />
      </LlmPage>
    </CardPage>
  );
}
