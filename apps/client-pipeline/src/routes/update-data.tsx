import { createFileRoute } from "@tanstack/react-router";
import { SectionsLayout } from "#components/update-data/sections-layout";
import { useUpdateDataSections } from "#hooks/use-update-data-sections";

export const Route = createFileRoute("/update-data")({
  component: UpdateDataPage,
  staticData: { wide: true },
});

/** Bulk changes to the photo JSON on GitHub, one subpage each, picked from a side navigation. */
function UpdateDataPage() {
  const { sections } = useUpdateDataSections();
  return (
    <SectionsLayout
      name="Update Data"
      description="Bulk changes to every photo's JSON on GitHub. Each one previews what it will change, then saves it as changes waiting for Commit."
      sections={sections}
      to="/update-data/$section"
    />
  );
}
