import type {
  Appearance,
  HomepageAlign,
  PhotoNamePlace,
} from "@servenup/appearance-shared/src/utils/appearance";
import { layoutOf, sketchName } from "@servenup/appearance-shared/src/utils/homepage";
import { cn } from "@servenup/shared/utils/utils";

/** The frosted glass the sketch's name, tiles and photo name sit on, as the homepage's do. */
const FROSTED = "border border-white/30 bg-white/20 text-white backdrop-blur";

/** The classes that line the sketch's column and its row of tiles up on each side. */
const ALIGN_CLASS: Record<HomepageAlign, { column: string; row: string }> = {
  left: { column: "items-start", row: "justify-start" },
  center: { column: "items-center", row: "justify-center" },
  right: { column: "items-end", row: "justify-end" },
};

/** Where the photo's name sits in the sketch for each place; "off" has none. */
const PHOTO_NAME_CLASS: Record<Exclude<PhotoNamePlace, "off">, string> = {
  "bottom-left": "bottom-2 left-2",
  "bottom-center": "bottom-2 left-1/2 -translate-x-1/2",
  "bottom-right": "right-2 bottom-2",
  "top-left": "top-2 left-2",
};

/** The sketch's row of four tiles, standing in for the main features. */
function Tiles({ className }: { className: string }) {
  return (
    <div className={cn("flex gap-1.5", className)}>
      {[0, 1, 2, 3].map((tile) => (
        <span key={tile} className={cn(FROSTED, "size-7 rounded-sm")} />
      ))}
    </div>
  );
}

/** The sketch's title: the site's logo, or its name while it has none. */
function Name({ look }: { look: Appearance }) {
  if (look.logo) {
    return (
      <img src={look.logo.url} alt="" className={cn(FROSTED, "h-10 w-auto rounded-md p-1.5")} />
    );
  }
  return (
    <span className={cn(FROSTED, "rounded-md px-3 py-1.5 text-lg font-semibold")}>
      {sketchName(look)}
    </span>
  );
}

/** The sketch's photo name at its place, or nothing while it's off. */
function PhotoName({ place }: { place: PhotoNamePlace }) {
  if (place === "off") return null;
  return (
    <span
      className={cn(
        FROSTED,
        "absolute rounded-sm px-1.5 py-0.5 text-[0.6rem]",
        PHOTO_NAME_CLASS[place],
      )}
    >
      Photo name
    </span>
  );
}

/**
 * A sketch of the portfolio's homepage laid out as the look says: the site's name or logo, the
 * row of feature tiles and the photo's name, each where it will be, over a stand-in for a photo.
 */
export function HomepagePreview({ look }: { look: Appearance }) {
  const { align, tiles, photoName } = layoutOf(look);
  const { column, row } = ALIGN_CLASS[align];
  const tileRow = <Tiles className={row} />;
  return (
    <div
      role="img"
      aria-label="Sketch of the homepage's layout"
      className="relative flex h-64 min-w-0 flex-1 flex-col rounded-lg bg-linear-to-b from-sky-700 to-emerald-900 px-6 py-10"
    >
      <div className={cn("flex flex-1 flex-col gap-3", column)}>
        {tiles === "top" && tileRow}
        <div className={cn("flex flex-1 flex-col justify-center gap-3", column)}>
          <Name look={look} />
          {tiles === "under-title" && tileRow}
        </div>
        {tiles === "bottom" && tileRow}
      </div>
      <PhotoName place={photoName} />
    </div>
  );
}
