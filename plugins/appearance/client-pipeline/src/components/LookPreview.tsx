import { SearchIcon } from "lucide-react";
import type { CSSProperties } from "react";
import {
  type Appearance,
  type Mode,
  RADII,
  bodyFont,
  headingFont,
  themeVars,
} from "@servenup/appearance-shared/src/utils/appearance";

/** The sample photo tiles' colors, standing in for photos, which no look changes. */
const TILES = ["#7c9cc4", "#c98f6b", "#8fb48a", "#b58ac2"];

/**
 * A small mock of a portfolio page drawn in one side of a look, with a title, quiet text, a search
 * box, both kinds of button, photo tiles and a box, so each of the look's parts shows somewhere.
 * It sets the look's variables on itself, so the pipeline's own colors around it stay as they are.
 */
export function LookPreview({ look, mode }: { look: Appearance; mode: Mode }) {
  const style = {
    ...themeVars(look[mode], mode),
    "--radius": `${RADII[look.radius].rem}rem`,
    fontFamily: bodyFont(look),
  } as CSSProperties;
  return (
    <div
      style={style}
      aria-label={`Preview of the portfolio in ${mode}`}
      role="img"
      className="bg-background text-foreground border-border flex min-w-0 flex-1 flex-col gap-3 rounded-lg border p-4"
    >
      <div>
        <p className="text-muted-foreground text-xs">Your portfolio</p>
        <p className="text-2xl font-semibold" style={{ fontFamily: headingFont(look) }}>
          Grid <span className="text-muted-foreground text-sm font-normal">736 photos</span>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="border-input text-muted-foreground flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md border px-2.5 text-sm">
          <SearchIcon className="size-3.5" aria-hidden />
          Search title, place, camera…
        </span>
        <span className="bg-primary text-primary-foreground flex h-8 items-center rounded-md px-3 text-sm font-medium">
          Square
        </span>
        <span className="border-border flex h-8 items-center rounded-md border px-3 text-sm font-medium">
          Show filters
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {TILES.map((color) => (
          <span key={color} className="aspect-square rounded-lg" style={{ background: color }} />
        ))}
      </div>
      <div className="bg-card text-card-foreground border-border flex items-center justify-between gap-2 rounded-xl border p-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">Morning in Kyoto</p>
          <p className="text-muted-foreground text-xs">Mar 3, 2026 · 35mm · f/2.8</p>
        </div>
        <span className="bg-muted text-muted-foreground rounded-md px-2 py-1 text-xs">Japan</span>
      </div>
    </div>
  );
}
