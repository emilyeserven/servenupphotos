import { createFileRoute } from "@tanstack/react-router";
import { CameraOverridesPage } from "#routes/camera-overrides/-components/CameraOverridesPage";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** The Camera Overrides page's search: `tab`, the Lenses tab when it's "lenses". */
interface CameraOverridesSearch {
  tab?: "lenses";
}

export const Route = createFileRoute("/camera-overrides/")({
  validateSearch: (search: Record<string, unknown>): CameraOverridesSearch =>
    search.tab === "lenses" ? { tab: "lenses" } : {},
  staticData: { crumbs: fixedCrumbs("Configuration", "Camera Overrides") },
  component: CameraOverridesPage,
});
