import type {
  HomepageAlign,
  HomepageLook,
  PhotoNamePlace,
  TilesPlace,
} from "@servenup/shared/utils/appearance";

/** The homepage's layout with every part decided: the owner's pick, or the usual place. */
export interface HomepageLayout {
  photoName: PhotoNamePlace;
  align: HomepageAlign;
  tiles: TilesPlace;
}

/** The homepage as it is with nothing picked: everything centered, the tiles under the name, the photo's name at the bottom left. */
const USUAL: HomepageLayout = { photoName: "bottom-left", align: "center", tiles: "under-title" };

/** The homepage's layout from what its owner picked, with the usual place for each part left out. */
export function homepageLayout(look: HomepageLook | undefined): HomepageLayout {
  return { ...USUAL, ...dropUnset(look ?? {}) };
}

/** An object without its undefined values, so they don't write over the usual ones. */
function dropUnset<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** The classes that line a column of the homepage up on each side, and its rows of tiles with it. */
export const ALIGN_CLASS: Record<HomepageAlign, { column: string; row: string }> = {
  left: { column: "items-start text-left", row: "justify-start" },
  center: { column: "items-center text-center", row: "justify-center" },
  right: { column: "items-end text-right", row: "justify-end" },
};

/** Where the showing photo's name sits on the screen for each place; "off" has none. */
export const PHOTO_NAME_CLASS: Record<Exclude<PhotoNamePlace, "off">, string> = {
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 justify-center",
  "bottom-right": "right-4 bottom-4 justify-end",
  "top-left": "top-4 left-4",
};
