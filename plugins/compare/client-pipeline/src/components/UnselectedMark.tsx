import { Link } from "@tanstack/react-router";
import { ArchiveXIcon } from "lucide-react";
import { fileId } from "#hooks/use-compare-edits";
import { unselectedIds } from "#queries/compare";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/**
 * "Unselected", linked to Unselected Photos on the Compare page, in place of the Gallery's or Photos
 * in Flight's Draft mark, when the photo wasn't chosen in a compare group, which leaves it off the
 * portfolio. Nothing for a photo another plugin hides.
 */
export function UnselectedMark({ file }: PropsOf<"gallery.photo-marks">) {
  const { data } = useCombinedData();
  const id = fileId(file);
  if (id === undefined || !unselectedIds(data).has(id)) return null;
  return <UnselectedLink />;
}

/** "Unselected", linked to Unselected Photos on the Compare page. */
export function UnselectedLink() {
  return (
    <Link
      to="/compare"
      hash="unselected"
      title="Not chosen in a compare group, so Commit leaves it off the portfolio"
      className="text-muted-foreground flex w-fit items-center gap-1 text-xs font-normal underline-offset-4 hover:underline"
    >
      <ArchiveXIcon className="size-3.5" aria-hidden />
      Unselected
    </Link>
  );
}
