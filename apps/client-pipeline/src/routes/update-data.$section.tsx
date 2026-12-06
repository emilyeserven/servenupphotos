import { createFileRoute } from "@tanstack/react-router";
import { SectionCard } from "#components/update-data/sections-layout";
import { useUpdateDataSections } from "#hooks/use-update-data-sections";

export const Route = createFileRoute("/update-data/$section")({
  component: UpdateDataSectionPage,
});

/**
 * One Update Data subpage: its card, once GitHub is set up. A plugin's subpage shows nothing while
 * the plugin's code loads, and there's no such page while the plugin is off.
 */
function UpdateDataSectionPage() {
  const { section } = Route.useParams();
  const { sections, pending } = useUpdateDataSections();
  const known = sections.some((s) => s.slug === section);
  if (!known && pending) return null;
  return <SectionCard name="Update Data" sections={sections} slug={section} />;
}
