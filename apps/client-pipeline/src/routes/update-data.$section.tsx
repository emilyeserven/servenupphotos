import { createFileRoute, redirect } from "@tanstack/react-router";
import { movedSections } from "#components/update-data/sections";
import { SectionCard } from "#components/update-data/sections-layout";
import { useUpdateDataSections } from "#hooks/use-update-data-sections";

export const Route = createFileRoute("/update-data/$section")({
  // Subpages that moved, such as Tag library to Tag Data, open where they are now.
  beforeLoad: ({ params }) => {
    const moved = movedSections[params.section];
    if (moved) throw redirect({ href: moved, replace: true });
  },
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
