import { DownloadOriginalButton } from "@/components/printing/download-original-button";
import { PrintPhotoTile } from "@/components/printing/print-photo-tile";
import { PrintPickButton } from "@/components/printing/print-pick-button";
import { usePrintCheck } from "@/components/printing/print-rating";
import { printMinPpi } from "@/stores/printing";
import type { CombinedPhoto } from "@/utils/group-photos";
import { belowMinimum } from "@/utils/print-quality";
import { cn } from "@/utils/utils";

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
