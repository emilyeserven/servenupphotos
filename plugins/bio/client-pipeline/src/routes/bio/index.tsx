import { createFileRoute } from "@tanstack/react-router";
import { BioEditorPage } from "#routes/bio/-components/BioEditorPage";
import {
  type GridFilters,
  parseGridFilters,
} from "@servenup/client-pipeline/src/components/gallery/grid-filters";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/bio/")({
  component: BioRoute,
  staticData: { wide: true, crumbs: fixedCrumbs("Publish", "Bio") },
  validateSearch: (search: Record<string, unknown>): GridFilters => parseGridFilters(search),
});

/** The bio the portfolio will show about the photographer, with its photos in order. */
function BioRoute() {
  return (
    <Page
      wide
      title="Bio"
      description="The bio the portfolio will show about you, written in Markdown, with its photos in the order it shows them: self-portraits that are only on the bio, and any of the portfolio's own photos. It's one JSON file, combined into ALLBIO.json."
    >
      <GitHubGate>{() => <BioEditorPage />}</GitHubGate>
    </Page>
  );
}
