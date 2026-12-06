import { TagIcon, TagsIcon } from "lucide-react";
import { tagTools } from "#utils/tag-tools";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Tags in the sidebar's Organize section, with Small Tags and the tag tools, under a Tools header, in its submenu. */
export function TagsNavItem({ onNavigate }: PropsOf<"sidebar.organize">) {
  return (
    <NavItem
      page={{
        title: "Tags",
        url: "/tags",
        icon: TagsIcon,
        children: [
          { title: "Small Tags", url: "/tags/small-tags", icon: TagIcon },
          ...tagTools.map((tool, i) => ({
            title: tool.title,
            url: "/tags/tools/$section" as const,
            section: tool.slug,
            icon: tool.icon,
            llm: tool.llm,
            heading: i === 0 ? "Tools" : undefined,
          })),
        ],
      }}
      onNavigate={onNavigate}
    />
  );
}
