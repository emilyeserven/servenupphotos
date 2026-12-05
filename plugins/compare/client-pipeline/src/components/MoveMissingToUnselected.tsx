import { ArchiveXIcon } from "lucide-react";
import { useCompareEdits } from "#hooks/use-compare-edits";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/**
 * Under the drafts whose images aren't in R2: why, usually, and **Move all to Unselected Photos**,
 * which marks them so they leave the drafts.
 */
export function MoveMissingToUnselected({ files }: PropsOf<"missing-images.actions">) {
  const { setAsideMissing } = useCompareEdits();
  return (
    <>
      <p className="text-muted-foreground text-sm">
        Their images aren&apos;t in R2, usually because they lost in a compare group and had their
        images deleted. Moving them to Unselected Photos takes them out of the drafts.
      </p>
      <Button className="w-fit" size="sm" onClick={() => setAsideMissing(files)}>
        <ArchiveXIcon />
        Move all to Unselected Photos
      </Button>
    </>
  );
}
