import type { SiteLook } from "#utils/plugin-manifest";
import { portfolioPlugins } from "#utils/plugins.gen";

/** The site's name while its owner hasn't picked one. */
const DEFAULT_SITE_NAME = "Serven Up Photos";

/** The first switched-on plugin's site look, read the first time it's asked for. */
let look: SiteLook | undefined;

/**
 * The site's name, logo and homepage layout as its owner picked them (a plugin's `siteLook`), or
 * an empty one while no plugin gives it. It's read on the first call rather than at load, since
 * the plugins' components import this file while `plugins.gen.ts` is still loading them.
 */
export function siteLook(): SiteLook {
  look ??= portfolioPlugins.find((plugin) => plugin.siteLook)?.siteLook ?? {};
  return look;
}

/** The site's name: the one its owner picked, or the portfolio's own. */
export function siteName(): string {
  return siteLook().name || DEFAULT_SITE_NAME;
}
