import { SparklesIcon } from "lucide-react";
import { smartAlbumFor } from "#queries/smart-albums";
import type { Group } from "@servenup/client-pipeline/src/queries/organize";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { ruleCount } from "@servenup/smart-albums-shared/src/utils/smart-albums";

/** A note after a Smart Album's name in the Albums list; nothing for an album of chosen photos. */
export function SmartMark({ album }: { album: Group }) {
  const { data } = useCombinedData();
  if (ruleCount(smartAlbumFor(data, album.id)?.rules) === 0) return null;
  return (
    <span className="text-muted-foreground ml-2 inline-flex items-center gap-1 text-xs">
      <SparklesIcon className="size-3" aria-hidden />
      Smart Album
    </span>
  );
}
