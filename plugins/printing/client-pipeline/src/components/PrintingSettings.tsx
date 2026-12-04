import { useQuery } from "@tanstack/react-query";
import { PresetsForm } from "#components/PresetsForm";
import { printPresetsQuery } from "#queries/presets";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";

/** Printing's page in Settings: the print sizes the Print size picker lists. */
export function PrintingSettings() {
  const presets = useQuery(printPresetsQuery);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Print sizes</CardTitle>
        <CardDescription>
          The sizes in Print Quality's and Print Queue's Print size list, in this order. Any other
          size can still be typed in as Custom. Saved on the backend, for every browser.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <QueryResult query={presets} pendingLabel="Reading the print sizes…">
          {(data) => <PresetsForm saved={data.presets} />}
        </QueryResult>
      </CardContent>
    </Card>
  );
}
