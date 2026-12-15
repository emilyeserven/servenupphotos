import { createFileRoute } from "@tanstack/react-router";
import { CaptionTemplatesPage } from "#routes/captions/-components/CaptionTemplatesPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

export const Route = createFileRoute("/captions/")({
  staticData: { crumbs: fixedCrumbs("Publish", "Captions") },
  component: CaptionTemplatesPage,
});
