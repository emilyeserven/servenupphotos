import { clamp } from "@servenup/shared/utils/values";

/** A box pixelates all of itself; a circle only the circle (an oval when it isn't square) that fits in it. */
export type FaceShape = "box" | "circle";

/**
 * How a circle's or a turned box's edge is pixelated: only the pixels inside it, so it keeps its
 * shape, or every block it touches whole, so the blocks' corners reach past it.
 */
export type CircleEdge = "inside" | "blocks";

/**
 * An area on a photo to hide by pixelating it, or to keep as it is, in pixels of the photo as it's
 * shown (turned upright from its EXIF orientation), as the backend takes it.
 */
export interface FaceBox {
  /** The box's top-left corner. */
  x: number;
  y: number;
  /** The box's size. */
  width: number;
  height: number;
  /** The pixelation's density: how many blocks fit across the box's longer side. Fewer hide more. */
  blocks: number;
  /** The area's shape; a box when left out. */
  shape?: FaceShape;
  /** A circle's or turned box's edge; only the pixels inside it when left out. */
  edge?: CircleEdge;
  /**
   * How far the area is turned clockwise about its middle, in whole degrees from -180 to 180; not
   * turned when left out. x, y, width and height are the box before it's turned.
   */
  rotation?: number;
  /** Keeps the area as the photo has it, undoing any pixelation there, such as hair over a face. */
  keep?: boolean;
}

/** The fewest and most blocks a face may have across its longer side, as the backend allows. */
export const MIN_BLOCKS = 3;
export const MAX_BLOCKS = 40;

/** face in whole pixels with its blocks in range, as the backend takes it. */
export function roundedBox(face: FaceBox): FaceBox {
  const x = Math.max(0, Math.round(face.x));
  const y = Math.max(0, Math.round(face.y));
  return {
    x,
    y,
    width: Math.max(1, Math.round(face.width)),
    height: Math.max(1, Math.round(face.height)),
    blocks: clamp(Math.round(face.blocks), MIN_BLOCKS, MAX_BLOCKS),
    ...shapeFields(face),
  };
}

/** degrees as a whole turn from -180 to 180, the way the backend takes it. */
export function normalRotation(degrees: number): number {
  const turn = Math.round(degrees) % 360;
  if (turn > 180) return turn - 360;
  return turn <= -180 ? turn + 360 : turn;
}

/** face's shape, edge, turn and keep mark as the backend takes them, leaving out the defaults. */
function shapeFields({ shape, edge, rotation = 0, keep }: FaceBox): Partial<FaceBox> {
  const turn = normalRotation(rotation);
  return {
    ...(shape === "circle" ? { shape } : {}),
    ...(edge === "blocks" && (shape === "circle" || turn !== 0) ? { edge } : {}),
    ...(turn === 0 ? {} : { rotation: turn }),
    ...(keep ? { keep } : {}),
  };
}

/** The photo's version keys in `images`, whose URLs change when the faces on them do. */
const MARKED_IMAGES = [
  "xlarge",
  "large",
  "medium",
  "small",
  "xsmall",
  "preview",
  "thumbnail",
  "thumbnailpreview",
] as const;

/**
 * images with every version's URL marked with `faces=<mark>`, keeping any other mark such as the
 * Square Thumbnail's crop. The versions keep their keys when they're remade, so the new URL makes
 * browsers and Cloudflare's cache fetch the pixelated version instead of the old one; R2 ignores it.
 */
export function withFacesMark(
  images: Record<string, unknown> | undefined,
  mark: string,
): Record<string, unknown> {
  const next = { ...images };
  for (const name of MARKED_IMAGES) {
    const url = next[name];
    if (typeof url !== "string" || !url) continue;
    const [base, query = ""] = url.split("?", 2) as [string, string?];
    const params = new URLSearchParams(query.replace(/#.*$/, ""));
    params.set("faces", mark);
    next[name] = `${base}?${params.toString().replaceAll("%2C", ",")}`;
  }
  return next;
}
