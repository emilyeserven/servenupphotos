import committedRelated from "@servenup/photo-data/related-photos/RELATEDPHOTOS.json";
import { localFile } from "@servenup/shared/utils/localize";

/** A photo shown in another's More like this drawer, with the note picked for it. */
export interface RelatedPhoto {
  id: number;
  /** Shown to the right of it in the drawer; null for the ones found automatically and picks without one. */
  note: string | null;
}

/**
 * One photo's related photos file, as the pipeline's Related Photos page saves it in
 * `related-photos/<photo ID>.json` and Commit combines them into RELATEDPHOTOS.json.
 */
export interface RelatedFile {
  /** The photo's ID. */
  id: number;
  /** The photos picked by hand, in order. */
  picked?: number[];
  /** The note shown beside each picked photo, by its ID. */
  notes?: Record<string, string>;
  /** The photos Find related photos found, best first. */
  similar?: number[];
}

/**
 * The photos a photo's More like this drawer shows, in order: the ones picked by hand, with their
 * notes, then the ones the pipeline found that aren't picked.
 */
export function relatedPhotos({
  picked = [],
  notes = {},
  similar = [],
}: RelatedFile): RelatedPhoto[] {
  const pickedIds = new Set(picked);
  return [
    ...picked.map((id) => ({ id, note: notes[String(id)]?.trim() || null })),
    ...similar.filter((id) => !pickedIds.has(id)).map((id) => ({ id, note: null })),
  ];
}

/** Each photo's related photos, in the drawer's order, by the photo's ID. */
export function relatedById(files: readonly RelatedFile[]): Map<number, RelatedPhoto[]> {
  return new Map(files.map((file) => [file.id, relatedPhotos(file)]));
}

/**
 * The related photos files the portfolio shows, from RELATEDPHOTOS.json. Like ALLPHOTOS.local.json,
 * RELATEDPHOTOS.local.json is git-ignored and only there locally, and wins when it is.
 */
const relatedFiles: readonly RelatedFile[] =
  localFile(
    import.meta.glob<RelatedFile[]>(
      "@servenup/photo-data/related-photos/RELATEDPHOTOS.local.json",
      {
        eager: true,
        import: "default",
      },
    ),
  ) ?? (committedRelated as RelatedFile[]);

const byId = relatedById(relatedFiles);

/** The photos the More like this drawer shows for the photo with this ID, in order; none when it has none. */
export function relatedTo(id: number): RelatedPhoto[] {
  return byId.get(id) ?? [];
}
