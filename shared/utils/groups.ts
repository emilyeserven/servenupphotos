import { localFile } from "#utils/localize";
import committedAlbums from "@servenup/photo-data/albums/ALLALBUMS.json";
import committedGenres from "@servenup/photo-data/genres/ALLGENRES.json";
import committedTags from "@servenup/photo-data/tags/ALLTAGS.json";

/** An album, tag or genre from ALLALBUMS.json, ALLTAGS.json or ALLGENRES.json, which photos list by ID. */
export interface Group {
  id: string;
  name: string;
  description?: string;
  /**
   * For an album, the ID of the album it's a sub-album of; for a tag, the more general tag it's a
   * kind of, such as "covered-street" for "shotengai"; for a subgenre, the broader genre, such as
   * "architecture" for "traditional-architecture". Missing, "" or null at the top.
   */
  parent?: string | null;
  /**
   * For an album, its place among the albums, 1 first, set on the pipeline's Albums page; for a
   * genre, its place among the genres, set on Reorganize Genres.
   */
  order?: number;
  /** For an album, the spots on the site that show its photos, such as "homepage". */
  spotlightZones?: string[];
  /**
   * For an album, which photos each of those spots puts first, by spot: "screen" for portrait
   * photos on a phone held upright and landscape photos elsewhere, or "none" for the album's
   * order. A spot left out matches the screen.
   */
  spotlightOrientation?: Record<string, "screen" | "none">;
  /**
   * For an album, the IDs of its photos in the order they're shown, set on the pipeline's album
   * page; missing or empty for the default order. Photos it leaves out come after the ones it lists.
   */
  photoOrder?: number[];
  /**
   * For an album, the IDs of up to 5 photos that stand for it on the Albums page, in order; missing
   * or empty for its first 5 photos.
   */
  covers?: number[];
  /**
   * For an album, its rows of photos with Markdown text above and below each, as its page shows
   * them; missing or empty for one photo after another.
   */
  layout?: AlbumRow[];
  /**
   * For an album, true when it's hidden on the pipeline: it and the albums inside it aren't on the
   * Albums page, the album filter or their own pages, though a spotlight zone still shows it.
   */
  hidden?: boolean;
  /**
   * For a Smart Album, the portfolio Grid's filters that pick its photos, by their URL names, such
   * as `{ "tag": "night", "orientation": "vertical" }`, set on the pipeline's album page; missing
   * or null for an album of chosen photos. See `lib/smart-albums.ts`.
   */
  rules?: Record<string, unknown> | null;
  /**
   * For a tag, true when it's a favorite, set on the pipeline's Tags page: the Tags page shows it
   * at the top, under Spotlight Tags.
   */
  favorite?: boolean;
  /**
   * For a tag or genre, the IDs of its photos, in order of ID. A photo's tags and genres come from
   * here, since its own JSON doesn't list them (`photosWithGroups` in `all-photos.ts`).
   */
  photos?: number[];
}

/** One row of an album's layout: Markdown text above, its photos side by side, and text below. */
export interface AlbumRow {
  /** Markdown shown above the row's photos; "" for none. */
  textAbove: string;
  /** The IDs of the row's photos, left to right; empty for a row that's only text. */
  photos: number[];
  /** Markdown shown below the row's photos; "" for none. */
  textBelow: string;
}

/** Ranks an album or genre without a place in the order after every one with one. */
function rank({ order }: Group): number {
  return order ?? Number.MAX_SAFE_INTEGER;
}

/** By place in the order, ones without one after, then by name. */
function byOrder(a: Group, b: Group): number {
  return rank(a) - rank(b) || a.name.localeCompare(b.name);
}

// Like ALLPHOTOS.local.json, these are git-ignored and only there locally; a glob doesn't fail
// when they're missing.
/** Every album, from ALLALBUMS.json, in the order set on the pipeline's Albums page. */
export const albums: Group[] = (
  localFile(
    import.meta.glob<Group[]>("@servenup/photo-data/albums/ALLALBUMS.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedAlbums as Group[])
).toSorted(byOrder);

/** Every tag, from ALLTAGS.json. */
export const tags: Group[] =
  localFile(
    import.meta.glob<Group[]>("@servenup/photo-data/tags/ALLTAGS.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedTags as Group[]);

/**
 * Every photographic genre, such as street or landscape, from ALLGENRES.json, in the order set on
 * the pipeline's Reorganize Genres page, then by name.
 */
export const genres: Group[] = (
  localFile(
    import.meta.glob<Group[]>("@servenup/photo-data/genres/ALLGENRES.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedGenres as Group[])
).toSorted(byOrder);

/** The albums, tags or genres in list directly inside the one with the ID, or the top-level ones for "". */
function children(list: Group[], parent: string): Group[] {
  return list.filter((group) => (group.parent ?? "") === parent && group.id !== parent);
}

/** The ID and the IDs of every album, tag or genre in list inside it, however deep; a loop stops where it comes back round. */
function withDescendants(list: Group[], id: string, found = new Set<string>()): Set<string> {
  if (found.has(id)) return found;
  found.add(id);
  for (const child of children(list, id)) withDescendants(list, child.id, found);
  return found;
}

/** The albums directly inside the album with the ID, or the top-level albums for "", in order. */
export function subAlbums(parent: string): Group[] {
  return children(albums, parent);
}

/**
 * The album's ID and the IDs of every album inside it, however deep, so a photo in a sub-album
 * counts as in the album too. A loop of parents stops where it comes back round.
 */
export function albumAndSubAlbums(id: string): Set<string> {
  return withDescendants(albums, id);
}

/** The tags whose parent is the tag with the ID, such as "shotengai" under "covered-street". */
export function subTags(parent: string): Group[] {
  return children(tags, parent);
}

/**
 * The tag's ID and the IDs of every tag under it, however deep, so a photo tagged "shotengai"
 * counts as tagged "covered-street" too.
 */
export function tagAndSubTags(id: string): Set<string> {
  return withDescendants(tags, id);
}

/** The subgenres of the genre with the ID, such as "traditional-architecture" under "architecture". */
export function subGenres(parent: string): Group[] {
  return children(genres, parent);
}

/**
 * The genre's ID and the IDs of every subgenre under it, however deep, so a photo of traditional
 * architecture counts as architecture too.
 */
export function genreAndSubGenres(id: string): Set<string> {
  return withDescendants(genres, id);
}

/** The top-level albums in order, counting ones whose parent isn't an album. */
function topAlbums(): Group[] {
  return albums.filter((album) => !albums.some((other) => other.id === album.parent));
}

/**
 * Every album in order, each with its sub-albums right after it, from the top level or from the
 * album with the ID parent. An album in a loop of parents is left out.
 */
export function albumTree(parent = "", seen = new Set<string>()): Group[] {
  const fresh = (parent ? subAlbums(parent) : topAlbums()).filter((a) => !seen.has(a.id));
  for (const album of fresh) seen.add(album.id);
  return fresh.flatMap((album) => [album, ...albumTree(album.id, seen)]);
}

/** The album with the ID, if there is one. */
function albumById(id?: string | null): Group | undefined {
  return albums.find((album) => album.id === id);
}

/** The album with the ID and every album it's inside, nearest first; a loop stops where it comes back round. */
function albumAncestry(id: string): Group[] {
  const chain: Group[] = [];
  for (let at = albumById(id); at && !chain.includes(at); at = albumById(at.parent)) chain.push(at);
  return chain;
}

/**
 * Whether the site lists the album with the ID and gives it a page: false when it, or an album
 * it's inside, is hidden on the pipeline.
 */
export function albumShown(id: string): boolean {
  return !albumAncestry(id).some((album) => album.hidden);
}
