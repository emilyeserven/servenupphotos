import { HeartIcon } from "lucide-react";
import { photoKey, printPhotoName } from "#routes/printing/-utils/print-queue";
import { togglePick } from "#routes/printing/queue/-utils/print-picks";
import { printPicks } from "#stores/printing";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";
import { cn } from "@servenup/client-pipeline/src/utils/utils";

/** A heart over a print queue photo's corner that marks it as one to actually print, or unmarks it. */
export function PrintPickButton({ photo }: { photo: CombinedPhoto }) {
  const picks = printPicks.use();
  const key = photoKey(photo);
  const picked = picks.includes(key);
  return (
    <button
      type="button"
      aria-pressed={picked}
      aria-label={`${picked ? "Un-heart" : "Heart"} ${printPhotoName(photo)} to print`}
      title={picked ? "Hearted to print" : "Heart to print"}
      onClick={() => printPicks.set(togglePick(picks, key))}
      className="bg-background/85 hover:bg-background focus-visible:ring-ring absolute top-2 right-2 flex size-8 items-center justify-center rounded-full shadow-sm outline-none focus-visible:ring-2"
    >
      <HeartIcon
        className={cn("size-4", picked ? "fill-rose-500 text-rose-500" : "text-muted-foreground")}
        aria-hidden
      />
    </button>
  );
}
