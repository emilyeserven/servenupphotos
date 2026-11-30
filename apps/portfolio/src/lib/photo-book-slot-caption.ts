import type { CaptionTemplate } from "@portfolio/lib/caption-place-form";
import { fillTemplate } from "@portfolio/lib/caption-place-form";
import { type CaptionLists, captionValues } from "@portfolio/lib/caption-template";
import type { BookSlot, PhotoBook } from "@portfolio/lib/photo-book";
import { withBookCameraName } from "@portfolio/lib/photo-book-cameras";
import { bookCaption, templateHasTitle } from "@portfolio/lib/photo-book-caption-titles";
import { withHiddenParts } from "@portfolio/lib/photo-book-hidden";
import { withStrippedLens } from "@portfolio/lib/photo-book-lenses";

/** How a book's captions name cameras and lenses and whether they have titles, set on its Info tab. */
export type BookNames = Pick<PhotoBook, "cameraNames" | "lensPrefixes" | "noCaptionTitles">;

/** A photo's fields with its camera called what the book calls it and its lens without its prefix. */
function bookFields(fields: Record<string, unknown>, names: BookNames): Record<string, unknown> {
  return withStrippedLens(withBookCameraName(fields, names.cameraNames), names.lensPrefixes);
}

/** A photo place's template caption, and whether it starts with the photo's title. */
export interface TemplateCaption {
  text: string;
  titled: boolean;
}

/**
 * The template filled in for a photo place from its photo's fields, with its camera and lens as the
 * book names them (see bookFields) and without the parts of its location hidden for it in the book,
 * its hidden lines still in, and whether it starts with a title (see templateHasTitle); "" without a
 * template.
 */
export function templateCaption(
  fields: Record<string, unknown>,
  slot: BookSlot,
  template: CaptionTemplate | undefined,
  lists: CaptionLists,
  names: BookNames,
): TemplateCaption {
  if (!template) return { text: "", titled: false };
  const values = captionValues(withHiddenParts(bookFields(fields, names), slot.hidden), lists);
  return { text: fillTemplate(template, values), titled: templateHasTitle(template, values) };
}

/**
 * What a photo place's caption says: the one written by hand, or else its template caption (filled)
 * without the lines hidden for it in the book, and with its first line blank when it has no title
 * (see bookCaption).
 */
export function slotCaption(
  slot: BookSlot,
  filled: () => TemplateCaption,
  noCaptionTitles: boolean | undefined,
): string {
  if (slot.caption !== null) return slot.caption;
  const { text, titled } = filled();
  return bookCaption(text, { titled, hidden: slot.hidden, noCaptionTitles });
}

/**
 * The caption template a book's captions are filled in with: the book's own, or else the first one
 * for the Photo Book, or else the first one for any platform (as defaultTemplate picks it).
 */
export function bookTemplate(
  templates: CaptionTemplate[],
  book: Pick<PhotoBook, "template"> | undefined,
  defaultTemplate: (templates: CaptionTemplate[]) => CaptionTemplate | undefined,
): CaptionTemplate | undefined {
  return templates.find((t) => t.id === book?.template) ?? defaultTemplate(templates);
}
