import type { CSSProperties, ReactNode } from "react";
import type { BookPage } from "@portfolio/lib/photo-book";

/** Draws the page's photo places and captions, by their place on the page, and its title. */
export interface PageParts {
  /** The page's title, typed on the page; nothing for a page without one. */
  title: ReactNode;
  slot: (i: number, shape: SlotShape, className?: string) => ReactNode;
  caption: (i: number, className?: string) => ReactNode;
}

/**
 * The shape a photo's place keeps on the page, whatever room the page gives it (a named one, or a
 * number for its width over its height), or `fill` for all the room, the photo cropped to fill it.
 */
export type SlotShape = "landscape" | "portrait" | "square" | "fill" | number;

/** Each kept shape's width over its height: 3:2, as the camera takes them, 2:3 turned, and 1:1. */
const SHAPE_RATIO: Record<Exclude<SlotShape, "fill">, number> = {
  landscape: 3 / 2,
  portrait: 2 / 3,
  square: 1,
};

/** The size of a place with shape in the room it's given, which is a size container. */
export function shapeStyle(shape: SlotShape): CSSProperties {
  if (shape === "fill") return { width: "100%", height: "100%" };
  const ratio = typeof shape === "number" ? shape : SHAPE_RATIO[shape];
  return { width: `min(100cqw, ${ratio * 100}cqh)`, aspectRatio: ratio };
}

/** What a page is called: the name it was given, or "Untitled page". */
export function pageName(page: BookPage): string {
  return page.name?.trim() || "Untitled page";
}
