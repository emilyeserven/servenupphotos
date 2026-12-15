import { createFileRoute } from "@tanstack/react-router";
import { AutogroupCard } from "#routes/compare/autogroup/-components/AutogroupCard";
import { LlmPage } from "@servenup/client-pipeline/src/components/llm-gate";
import { Page } from "@servenup/client-pipeline/src/components/page";
import type { RouteCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** Pipeline › Compare › Autogroup, with Compare linking back to its page. */
const autogroupCrumbs: RouteCrumbs = ({ children }) =>
  children([
    { title: "Pipeline" },
    { title: "Compare", link: { to: "/compare" } },
    { title: "Autogroup" },
  ]);

export const Route = createFileRoute("/compare/autogroup/")({
  component: AutogroupPage,
  staticData: { crumbs: autogroupCrumbs },
});

/** The Autogroup page, under Compare in the sidebar: an LLM feature, so only a note while they're off. */
function AutogroupPage() {
  return (
    <Page
      title="Autogroup"
      description="Asks an LLM which photos are too similar to all be posted, then puts them in compare groups."
    >
      <LlmPage>
        <AutogroupCard />
      </LlmPage>
    </Page>
  );
}
