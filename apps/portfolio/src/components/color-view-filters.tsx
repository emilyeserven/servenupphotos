import { SlidersHorizontal } from "lucide-react";
import { useId, useState } from "react";
import { FilterCount } from "@servenup/shared/components/photo-filters";
import { Button } from "@servenup/shared/components/ui/button";
import { VividnessControl } from "@servenup/shared/components/vividness-control";
import type { VividMeasure } from "@servenup/shared/utils/color-sort";

/**
 * The Color page's **Filters** button, beside the view picker, which opens the vividness controls:
 * **Average / Peak** and **Vividness at least**. Hidden at first, so the wheel or chart gets the
 * room. Peak is the default here; while they're changed from their defaults, the button says how many.
 */
export function ColorViewFilters({
  vivid = 0,
  measure = "peak",
}: {
  vivid?: number;
  measure?: VividMeasure;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const count = Number(vivid > 0) + Number(measure !== "peak");
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        <SlidersHorizontal aria-hidden />
        {open ? "Hide filters" : "Filters"}
        <FilterCount count={count} />
      </Button>
      <div id={panelId} hidden={!open} className="w-full">
        {open && (
          <div className="w-fit rounded-md border bg-background/90 p-2 shadow-xs backdrop-blur-sm dark:border-input">
            <VividnessControl vivid={vivid} measure={measure} defaultMeasure="peak" />
          </div>
        )}
      </div>
    </>
  );
}
