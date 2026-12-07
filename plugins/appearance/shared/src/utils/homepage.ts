// The homepage's layout as Settings → Appearance edits it: each part decided, and the changes
// its fields make to the look (plugins/appearance/docs/README.md#the-homepage).
import type {
  Appearance,
  HomepageAlign,
  HomepageLook,
  PhotoNamePlace,
  TilesPlace,
} from "#utils/appearance";

/** The homepage's layout with every part decided: the look's pick, or the usual place. */
export interface HomepageLayout {
  photoName: PhotoNamePlace;
  align: HomepageAlign;
  tiles: TilesPlace;
}

/** The homepage's layout from a look, with the usual place for each part it leaves out. */
export function layoutOf(look: Appearance): HomepageLayout {
  const {
    photoName = "bottom-left",
    align = "center",
    tiles = "under-title",
  } = look.homepage ?? {};
  return { photoName, align, tiles };
}

/** The look with some parts of its homepage layout changed, keeping the rest. */
export function withLayout(look: Appearance, part: HomepageLook): Appearance {
  return { ...look, homepage: { ...look.homepage, ...part } };
}

/** The look with its site name set, or left out again when the name is empty. */
export function withSiteName(look: Appearance, name: string): Appearance {
  return { ...look, siteName: name === "" ? undefined : name };
}

/** The name the homepage's sketch shows: the look's, or a stand-in while it has none. */
export function sketchName(look: Appearance): string {
  return look.siteName ?? "Your portfolio";
}
