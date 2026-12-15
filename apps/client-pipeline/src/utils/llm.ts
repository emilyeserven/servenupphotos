import type { NavPage } from "#components/sidebar/nav-groups";

/** Something a list shows that may be an LLM feature, such as a sidebar page or an Update Data subpage. */
interface MaybeLlm {
  /** True when it's an LLM feature, hidden while the LLM features are off. */
  llm?: boolean;
}

/** The items of a list that show while the LLM features are `on`: all of them, or the ones that aren't LLM features. */
export function withoutLlm<T extends MaybeLlm>(items: readonly T[], on: boolean): readonly T[] {
  return on ? items : items.filter((item) => !item.llm);
}

/**
 * A sidebar page as it shows while the LLM features are `on`: null when it's an LLM feature and
 * they're off, otherwise itself with its submenu's LLM pages left out. A left-out page's submenu
 * header (such as Tools under Tags) moves to the next page shown, so the group keeps its header.
 */
export function navPageShown(page: NavPage, on: boolean): NavPage | null {
  if (on) return page;
  if (page.llm) return null;
  if (!page.children) return page;
  const children: NavPage[] = [];
  let heading: string | undefined;
  for (const child of page.children) {
    if (child.llm) {
      heading ??= child.heading;
      continue;
    }
    children.push(heading && !child.heading ? { ...child, heading } : child);
    heading = undefined;
  }
  return { ...page, children: children.length ? children : undefined };
}

/**
 * The note on a plugin's tile in Settings about the LLM features: a warning while its switch is on
 * but it's off because they are, a plain note that it needs them otherwise, and nothing for a
 * plugin that doesn't need them.
 */
export function llmPluginNote(
  needsLlm: boolean | undefined,
  switchedOn: boolean,
  llmOn: boolean,
): { warning: boolean; text: string } | undefined {
  if (!needsLlm) return undefined;
  if (switchedOn && !llmOn)
    return { warning: true, text: "Stays off until the LLM features are turned on in Settings." };
  return { warning: false, text: "Needs the LLM features on" };
}
