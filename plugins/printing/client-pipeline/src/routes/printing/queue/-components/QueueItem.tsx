import { DownloadOriginalButton } from "#routes/printing/-components/DownloadOriginalButton";
import { PrintPhotoTile } from "#routes/printing/-components/PrintPhotoTile";
import { usePrintCheck } from "#routes/printing/-components/PrintRatingBadge";
import { belowMinimum } from "#routes/printing/-utils/print-quality";
import { PrintPickButton } from "#routes/printing/queue/-components/PrintPickButton";
import { printMinPpi } from "#stores/printing";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";
import { cn } from "@servenup/client-pipeline/src/utils/utils";

/**
 * One photo in the print queue: its tile with its rating, its heart to pick it for printing, and its
 * Original JPEG download, grayed out when it prints below the minimum PPI.
 */
export function QueueItem({ photo }: { photo: CombinedPhoto }) {
  const { check } = usePrintCheck(photo);
  const minimum = printMinPpi.use();
  const below = belowMinimum(check, minimum);
  return (
    <li
      className={cn(
        "relative flex flex-col gap-1 transition",
        below && "opacity-40 grayscale hover:opacity-70",
      )}
      title={below ? `Below the minimum of ${minimum} ppi` : undefined}
    >
      <PrintPhotoTile photo={photo} />
      <PrintPickButton photo={photo} />
      <DownloadOriginalButton photo={photo} />
    </li>
  );
}
