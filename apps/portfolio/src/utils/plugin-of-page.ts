/** Whether pathname is prefix or a page under it. */
function isUnder(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * The plugin a page belongs to: the plugin that claims a path the page is at or under (such as
 * Trips' `/albums/trips`), or else the one its path's first part names (a plugin's other pages are
 * under `/<plugin ID>`), or undefined for one of the portfolio's own pages.
 */
export function pluginOfPage(
  pathname: string,
  plugins: readonly string[],
  claimed: readonly (readonly [string, string])[] = [],
): string | undefined {
  const claim = claimed.find(([prefix]) => isUnder(pathname, prefix));
  if (claim) return claim[1];
  const first = pathname.split("/")[1] ?? "";
  return plugins.includes(first) ? first : undefined;
}
