import { createFileRoute } from "@tanstack/react-router";
import { useGroups } from "#hooks/use-groups";
import { CompareGroupList } from "#routes/compare/-components/CompareGroupList";
import { CompareGroupView } from "#routes/compare/-components/CompareGroupView";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

interface CompareSearch {
  /** The compare group shown head-to-head; every group is listed when left out. */
  group?: string;
}

export const Route = createFileRoute("/compare/")({
  component: ComparePage,
  staticData: { wide: true, crumbs: fixedCrumbs("Pipeline", "Compare") },
  validateSearch: (search: Record<string, unknown>): CompareSearch =>
    typeof search.group === "string" && search.group ? { group: search.group } : {},
});

function ComparePage() {
  const { group } = Route.useSearch();
  const compare = useGroups();
  return (
    <Page
      wide
      title={group ?? "Compare"}
      description="Photos from the Gallery and Photos in Flight weighed head-to-head, to decide which one gets posted. Only the pipeline shows these groups."
    >
      {group ? (
        <CompareGroupView name={group} compare={compare} />
      ) : (
        <CompareGroupList compare={compare} />
      )}
    </Page>
  );
}
