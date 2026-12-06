import { BookImageIcon, LightbulbIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Albums in the sidebar's Organize section, with Album Suggestions in its submenu. */
export function AlbumsNavItem({ onNavigate }: PropsOf<"sidebar.organize">) {
  return (
    <NavItem
      page={{
        title: "Albums",
        url: "/albums",
        icon: BookImageIcon,
        children: [
          {
            title: "Album Suggestions",
            url: "/albums/suggestions",
            icon: LightbulbIcon,
            llm: true,
          },
        ],
      }}
      onNavigate={onNavigate}
    />
  );
}
