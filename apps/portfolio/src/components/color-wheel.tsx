import { useMemo } from "react";
import { PinBoard, type BoardLook } from "#components/pin-board";
import type { ColorDisplay } from "#utils/color-display";
import { hueAngle, keepInWheel, WHEEL_BACKGROUND, wheelPoint } from "#utils/color-wheel";
import { PIN_GAP_PX } from "#utils/pin-markers";
import type { ViewportSize } from "#utils/use-wheel-zoom";
import { type VividMeasure, vividnessOf } from "@servenup/shared/utils/color-sort";
import type { ColorShare } from "@servenup/shared/utils/photo-colors";
import type { PhotoImage } from "@servenup/shared/utils/photos";

/** A photo the wheel can place: its thumbnail, colors and vividness. */
interface WheelPhoto {
  id: number;
  title: string;
  image: PhotoImage;
  palette: ColorShare[];
  vividness: number;
  peakVividness: number;
}

/**
 * The least vividness the wheel's edge stands for, so a page of only muted photos isn't stretched
 * out to the edge as though they were vivid.
 */
const MIN_EDGE = 20;

/** A pin's widest and narrowest in pixels. */
const MAX_PIN_PX = 32;
const MIN_PIN_PX = 14;

/** How much of the wheel the pins may cover between them before they're made smaller to fit. */
const PIN_COVER = 0.5;

/**
 * How wide each pin is, in pixels, for count pins on a wheel canvas big: as big as they can be
 * while covering only PIN_COVER of the wheel between them, so a phone's smaller wheel still has
 * room to spread them out.
 */
function pinSize({ width, height }: ViewportSize, count: number): number {
  const wheelArea = Math.PI * (0.47 * width) * (0.47 * height);
  const fits = Math.sqrt((wheelArea * PIN_COVER) / Math.max(count, 1)) - PIN_GAP_PX;
  return Math.round(Math.min(MAX_PIN_PX, Math.max(MIN_PIN_PX, fits)));
}

/**
 * The wheel as a pin board, stretched to fill the space it's given, an oval when that isn't
 * square, its pins kept inside the oval of colors. The colors are drawn as a circle, then squashed
 * by the board's height over its width, so they stretch as the pins' places do.
 */
const WHEEL_LOOK: BoardLook = {
  pinSize,
  keep: ({ width, height }) => keepInWheel(width, height),
  background: (
    <span
      aria-hidden
      className="absolute top-0 left-0 aspect-square w-full origin-top"
      style={{ transform: "scaleY(var(--board-aspect))" }}
    >
      <span className="absolute inset-0 rounded-full" style={{ background: WHEEL_BACKGROUND }} />
    </span>
  ),
  className: "",
  minimapClassName: "rounded-[50%]",
  wholeLabel: "Show the whole wheel",
  fadeTop: false,
};

/**
 * The photos as pins on a color wheel, like the Map page's: around it by hue, red at the top, and
 * out from the gray middle by vividness (by measure), the most vivid at the edge. Clicking a pin
 * opens the photo. It zooms, pans and clusters crowded pins as a PinBoard does.
 */
export function ColorWheel<T extends WheelPhoto>({
  photos,
  measure,
  display,
  onOpen,
}: {
  photos: T[];
  measure: VividMeasure;
  /** The display options: the pins' size, how readily they're grouped, how groups look. */
  display: ColorDisplay;
  onOpen: (photo: T) => void;
}) {
  const mostVivid = Math.max(MIN_EDGE, ...photos.map((photo) => vividnessOf(photo, measure)));
  const places = useMemo(
    () =>
      photos.map((photo) =>
        wheelPoint(hueAngle(photo.palette), vividnessOf(photo, measure), mostVivid),
      ),
    [photos, measure, mostVivid],
  );
  return (
    <PinBoard photos={photos} places={places} look={WHEEL_LOOK} display={display} onOpen={onOpen} />
  );
}
