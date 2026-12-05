import { useMemo } from "react";
import type { BookSlot, PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import {
  type LocationPart,
  captionLineParts,
  locationParts,
} from "@servenup/books-shared/src/utils/photo-book-hidden";
import {
  type BookNames,
  type TemplateCaption,
  bookTemplate,
  slotCaption,
  templateCaption,
} from "@servenup/books-shared/src/utils/photo-book-slot-caption";
import { allOverrides } from "@servenup/client-pipeline/src/queries/cameras";
import { captionTemplates } from "@servenup/client-pipeline/src/queries/captions";
import { customLenses } from "@servenup/client-pipeline/src/queries/lenses";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import {
  useChangedPhotoFiles,
  useCombinedData,
} from "@servenup/client-pipeline/src/stores/combined-data";
import { overrideChanges } from "@servenup/client-pipeline/src/utils/camera-overrides";
import { PHOTO_BOOK_PLATFORM } from "@servenup/client-pipeline/src/utils/social-posts";
import { currentData } from "@servenup/client-pipeline/src/utils/social-schedule";
import { defaultCaptionTemplate } from "@servenup/shared/utils/caption-place-form";
import { type CaptionTemplate } from "@servenup/shared/utils/caption-place-form";
import { captionLists } from "@servenup/shared/utils/caption-template";

/**
 * The caption templates, and the one the book's captions are filled in with: the book's own, or
 * else the first one for the Photo Book, or else the first one for any platform.
 */
export function useBookTemplate(book: PhotoBook | undefined) {
  const { data } = useCombinedData();
  const templates = captionTemplates(data);
  const template = bookTemplate(templates, book, (all) =>
    defaultCaptionTemplate(all, PHOTO_BOOK_PLATFORM.id),
  );
  return { templates, template };
}

/**
 * A photo's fields as its caption fills them in: its data with the changes not committed yet and
 * the camera and lens overrides and custom lens made over it, even ones not applied to the photo
 * file yet.
 */
export function usePhotoFields() {
  const { data } = useCombinedData();
  const changed = useChangedPhotoFiles();
  const settings = useMemo(
    () => ({ overrides: allOverrides(data), lenses: customLenses(data) }),
    [data],
  );
  return (photo: SocialPhoto): Record<string, unknown> => {
    const saved = (currentData(photo, changed) ?? {}) as Record<string, unknown>;
    return { ...saved, ...overrideChanges(settings.overrides, settings.lenses, saved) };
  };
}

/**
 * The template filled in for each photo place from the photo's fields (see usePhotoFields), with its
 * camera and lens as the book names them (see bookFields) and without the parts of its location
 * hidden for it in the book, its hidden lines still in, and whether it starts with a title (see
 * templateHasTitle); "" without a photo or a template.
 */
function useTemplateCaption(
  photos: Map<string, SocialPhoto>,
  template: CaptionTemplate | undefined,
  names: BookNames,
) {
  const { data } = useCombinedData();
  const lists = useMemo(() => captionLists(data), [data]);
  const fieldsOf = usePhotoFields();
  return (slot: BookSlot): TemplateCaption => {
    const photo = photos.get(slot.photo);
    if (!photo) return { text: "", titled: false };
    return templateCaption(fieldsOf(photo), slot, template, lists, names);
  };
}

/**
 * What each photo place's caption says: the one written by hand, or else the template's (see
 * useTemplateCaption) without the lines hidden for it in the book, and with its first line blank
 * when it has no title (see bookCaption).
 */
export function useCaptionFor(
  photos: Map<string, SocialPhoto>,
  template: CaptionTemplate | undefined,
  names: BookNames,
) {
  const filled = useTemplateCaption(photos, template, names);
  return (slot: BookSlot): string => slotCaption(slot, () => filled(slot), names.noCaptionTitles);
}

/**
 * The parts of each slot's photo's location its caption can leave out, then the lines of its
 * template's caption; none without a photo.
 */
export function usePartsFor(
  photos: Map<string, SocialPhoto>,
  template: CaptionTemplate | undefined,
  names: BookNames,
) {
  const { data } = useCombinedData();
  const lists = useMemo(() => captionLists(data), [data]);
  const fieldsOf = usePhotoFields();
  const filled = useTemplateCaption(photos, template, names);
  return (slot: BookSlot): LocationPart[] => {
    const photo = photos.get(slot.photo);
    if (!photo) return [];
    const { text, titled } = filled(slot);
    return [...locationParts(fieldsOf(photo), lists), ...captionLineParts(text, titled)];
  };
}
