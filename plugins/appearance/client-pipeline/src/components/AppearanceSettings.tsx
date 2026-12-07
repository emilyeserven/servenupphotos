import { AppearanceEditor } from "#components/AppearanceEditor";
import { savedAppearance } from "#queries/appearance";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";

/**
 * The Appearance plugin's page in Settings: the portfolio's look, picked with a preview and saved
 * as a change waiting for Commit, so the portfolio's next build has it
 * (`plugins/appearance/docs/README.md`).
 */
export function AppearanceSettings() {
  const combined = useCombinedData();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          How the portfolio looks to visitors: its colors in light and in dark, its font and how
          round its corners are. Start from a preset or pick your own. The pipeline keeps its own
          look.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <QueryResult query={combined} pendingLabel="Reading the portfolio's look…">
          {(data) => <AppearanceEditor saved={savedAppearance(data)} />}
        </QueryResult>
      </CardContent>
    </Card>
  );
}
