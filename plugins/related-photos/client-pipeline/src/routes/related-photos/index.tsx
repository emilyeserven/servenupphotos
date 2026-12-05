import { createFileRoute } from "@tanstack/react-router";
import { FindSimilarCard } from "#routes/related-photos/-components/FindSimilarCard";
import { PickSimilarCard } from "#routes/related-photos/-components/PickSimilarCard";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";
import { WithGitHub } from "@servenup/client-pipeline/src/components/update-data/sections-layout";

export const Route = createFileRoute("/related-photos/")({
  staticData: { crumbs: fixedCrumbs("Organize", "Related Photos") },
  component: SimilarPhotosPage,
});

/** The Related Photos page, under Organize in the sidebar: what the portfolio's More like this drawer shows. */
function SimilarPhotosPage() {
  return (
    <Page
      title="Related Photos"
      description="Chooses the photos the portfolio's More like this drawer shows for each photo."
    >
      <WithGitHub
        render={() => (
          <div className="flex flex-col gap-6">
            <FindSimilarCard />
            <PickSimilarCard />
          </div>
        )}
      />
    </Page>
  );
}
