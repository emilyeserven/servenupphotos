import { createFileRoute } from "@tanstack/react-router";
import { DescribeStylePage } from "#components/describe-style/describe-style-page";
import { parseGridFilters } from "#components/gallery/grid-filters";
import { LlmPage } from "#components/llm-gate";
import { GitHubGate } from "#components/organize-page";
import { Page } from "#components/page";
import { type DescribeStyleSearch, parsePublishedOnly } from "#utils/style-prompt";

export const Route = createFileRoute("/prompts/describe-style")({
  component: DescribeStyleRoute,
  staticData: { wide: true },
  validateSearch: (search: Record<string, unknown>): DescribeStyleSearch => ({
    ...parseGridFilters(search),
    published: parsePublishedOnly(search),
  }),
});

/** A prompt that asks an LLM to describe the photographer's style from links to their photos. */
function DescribeStyleRoute() {
  return (
    <Page
      wide
      title="Describe my style"
      description="Copy a prompt that links small versions of your photos and asks an LLM to describe your photography style. Narrow the photos down with the portfolio's filters to ask about one trip, a year, a place or a camera."
    >
      <LlmPage>
        <GitHubGate>{() => <DescribeStylePage />}</GitHubGate>
      </LlmPage>
    </Page>
  );
}
