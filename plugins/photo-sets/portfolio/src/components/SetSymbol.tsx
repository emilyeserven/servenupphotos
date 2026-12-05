import { Image } from "lucide-react";
import { MarkerTile, SYMBOL_PIN } from "@servenup/portfolio/src/components/map-legend-symbols";
import { cn } from "@servenup/shared/utils/utils";

/** A Photo Set's marker in the map's key: a photo's pin with a second square stacked behind it. */
export function SetSymbol() {
  return (
    <MarkerTile>
      <span className="relative size-4">
        <span
          className={cn(SYMBOL_PIN, "absolute top-[-3px] left-[3px] bg-neutral-400 ring-white")}
        />
        <span className={cn(SYMBOL_PIN, "absolute inset-0 bg-muted ring-white")}>
          <Image className="size-2.5 text-muted-foreground" aria-hidden />
        </span>
      </span>
    </MarkerTile>
  );
}

/** What a Photo Set is, and what clicking one does, behind the key row's (?). */
export function SetHelp() {
  return (
    <p>Photos kept together as one marker at every zoom. Click it to see its photos in a grid.</p>
  );
}
