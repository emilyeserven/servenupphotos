import { createFileRoute } from "@tanstack/react-router";
import { PrintQueue } from "#routes/printing/queue/-components/print-queue-page";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/printing/queue/")({
  component: PrintQueueRoute,
  staticData: { wide: true, crumbs: fixedCrumbs("Printing", "Print Queue") },
});

/** The Print Queue page, under Printing in the sidebar: the photos in the album chosen as the queue. */
function PrintQueueRoute() {
  return (
    <Page
      wide
      title="Print Queue"
      description="The photos waiting to be printed: one album, chosen here, is the print queue. Each photo shows how clear it prints at the size picked."
    >
      <GitHubGate>{() => <PrintQueue />}</GitHubGate>
    </Page>
  );
}
