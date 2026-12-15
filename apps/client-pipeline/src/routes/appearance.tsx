import { createFileRoute } from "@tanstack/react-router";
import { AppearancePage } from "#components/appearance/AppearancePage";
import { Page } from "#components/page";
import { QueryResult } from "#components/query-result";
import { savedAppearance } from "#queries/appearance";
import { useCombinedData } from "#stores/combined-data";

export const Route = createFileRoute("/appearance")({ component: AppearanceRoute });

/**
 * Portfolio Appearance: the portfolio's look, its name or logo, its homepage's layout and its main
 * features, picked here and saved as a change waiting for Commit, so the portfolio's next build
 * has them (`docs/portfolio-appearance.md`).
 */
function AppearanceRoute() {
  const combined = useCombinedData();
  return (
    <Page
      title="Portfolio Appearance"
      wide
      description="How the portfolio looks to visitors: its colors, fonts and corners, its name or logo, its homepage and its main features. The pipeline keeps its own look."
    >
      <QueryResult query={combined} pendingLabel="Reading the portfolio's look…">
        {(data) => <AppearancePage saved={savedAppearance(data)} />}
      </QueryResult>
    </Page>
  );
}
