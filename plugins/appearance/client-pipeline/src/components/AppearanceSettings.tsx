import { AppearancePage } from "#components/AppearancePage";
import { savedAppearance } from "#queries/appearance";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

/**
 * The Appearance plugin's page in Settings: the portfolio's look and its main features, picked
 * here and saved as a change waiting for Commit, so the portfolio's next build has them
 * (`plugins/appearance/docs/README.md`).
 */
export function AppearanceSettings() {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the portfolio's look…">
      {(data) => <AppearancePage saved={savedAppearance(data)} />}
    </QueryResult>
  );
}
