import { SAVED_LOOK } from "#utils/saved-look";
import type { HomepageLook, Logo } from "@servenup/shared/utils/appearance";

/** The site's name while its owner hasn't picked one. */
const DEFAULT_SITE_NAME = "Serven Up Photos";

/** What the site's owner picked for the whole site beyond its colors: its name, logo and homepage layout. */
export interface SiteLook {
  /** The site's name, on the homepage and in the link back to it; the portfolio's own when left out. */
  name?: string;
  /** The logo the homepage shows in place of the name, which becomes its alt text. */
  logo?: Logo;
  homepage?: HomepageLook;
}

/**
 * The site's name, logo and homepage layout as its owner picked them on the pipeline's Portfolio
 * Appearance page, or an empty one while no look is saved (`docs/portfolio-appearance.md`).
 */
export function siteLook(): SiteLook {
  return { name: SAVED_LOOK?.siteName, logo: SAVED_LOOK?.logo, homepage: SAVED_LOOK?.homepage };
}

/** The site's name: the one its owner picked, or the portfolio's own. */
export function siteName(): string {
  return siteLook().name || DEFAULT_SITE_NAME;
}
