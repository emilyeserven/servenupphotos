import { createFileRoute } from "@tanstack/react-router";
import { LightroomImportPage } from "#routes/lightroom-albums/import/-components/LightroomImportPage";
import type { RouteCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** Pipeline › Lightroom Albums › Import, with Lightroom Albums linking back to its page. */
const importCrumbs: RouteCrumbs = ({ children }) =>
  children([
    { title: "Pipeline" },
    { title: "Lightroom Albums", link: { to: "/lightroom-albums" } },
    { title: "Import" },
  ]);

export const Route = createFileRoute("/lightroom-albums/import/")({
  component: LightroomImportPage,
  staticData: { crumbs: importCrumbs },
});
