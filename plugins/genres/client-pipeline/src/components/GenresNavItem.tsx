import { LightbulbIcon, ListTreeIcon, ShapesIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Genres in the sidebar's Organize section, with Reorganize Genres and Genre Suggestions in its submenu. */
export function GenresNavItem({ onNavigate }: PropsOf<"sidebar.organize">) {
  return (
    <NavItem
      page={{
        title: "Genres",
        url: "/genres",
        icon: ShapesIcon,
        children: [
          { title: "Reorganize Genres", url: "/genres/reorganize", icon: ListTreeIcon },
          {
            title: "Genre Suggestions",
            url: "/genres/suggestions",
            icon: LightbulbIcon,
            llm: true,
          },
        ],
      }}
      onNavigate={onNavigate}
    />
  );
}
