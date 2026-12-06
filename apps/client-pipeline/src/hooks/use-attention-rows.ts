import { useMemo, useState } from "react";
import type { AttentionRow } from "#components/dashboard/needs-attention-table";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import type { SocialCalendar } from "#queries/publish";
import { useChangedPhotoFiles, useCombinedData } from "#stores/combined-data";
import { isoDate } from "@servenup/shared/utils/dates";

/**
 * The Needs attention rows every switched-on plugin adds (its manifest's `attentionRows`), such as
 * Instagram's fewer than a week of posts scheduled, from the photo files read for the card with the
 * changes not committed yet; none while no such plugin is on.
 */
export function useAttentionRows(calendar: SocialCalendar): AttentionRow[] {
  const { manifests } = usePluginManifests();
  const changed = useChangedPhotoFiles();
  const { data } = useCombinedData();
  // Read the clock once, as the Instagram calendar does.
  const [today] = useState(() => isoDate(new Date()));
  return useMemo(
    () =>
      manifests.flatMap(
        (manifest) =>
          manifest.attentionRows?.({ photos: calendar.photos, changed, data, today }) ?? [],
      ),
    [manifests, calendar.photos, changed, data, today],
  );
}
