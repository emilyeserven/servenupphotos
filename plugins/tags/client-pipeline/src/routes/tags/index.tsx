import { createFileRoute } from "@tanstack/react-router";
import { TagNamesCard } from "#routes/tags/-components/TagNamesCard";
import { GroupPage } from "@servenup/client-pipeline/src/components/organize-page";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";
import { FavoriteTagsCard } from "@servenup/client-pipeline/src/components/tag-favorites";

export const Route = createFileRoute("/tags/")({
  component: TagsPage,
  staticData: { crumbs: fixedCrumbs("Organize", "Tags") },
});

/** The Tags page: Favorite tags, the New tag form, Tag names to fix, then every tag. */
function TagsPage() {
  return (
    <GroupPage
      kind="tags"
      extra={{
        top: ({ organize }) => <FavoriteTagsCard organize={organize} />,
        afterNew: ({ organize, onSaved }) => <TagNamesCard organize={organize} onSaved={onSaved} />,
      }}
    />
  );
}
