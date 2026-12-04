import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { instagramQueueQuery } from "#queries/queue";
import { linksToSave } from "#utils/queue";
import { usePostedPhotoFiles } from "@servenup/client-pipeline/src/components/social-post-date-picker";
import { socialCalendarQuery } from "@servenup/client-pipeline/src/queries/publish";
import { useLocalEditsStore } from "@servenup/client-pipeline/src/stores/local-edits";

/**
 * Puts the link of each post the Instagram queue has put up on the photo's Instagram post for that
 * day, as a local edit of its `socialPosts` the sync button counts and **Commit** saves, as Mark as
 * Scheduled does. A post that already has a link is left as it is.
 */
export function useSaveQueuedLinks() {
  const queued = useQuery(instagramQueueQuery).data;
  const read = useQuery(socialCalendarQuery).data?.photos;
  const files = usePostedPhotoFiles();
  const setField = useLocalEditsStore((state) => state.setField);
  useEffect(() => {
    if (!queued || !read) return;
    const links = linksToSave(queued, files);
    if (links.length === 0) return;
    setField(
      "socialPosts",
      links.map(({ path, value }) => ({
        path,
        before: read.find((photo) => photo.path === path)?.data ?? {},
        value,
      })),
    );
  }, [queued, read, files, setField]);
}
