import { FolderTreeIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Lightroom Albums in the sidebar's Pipeline section. */
export function LightroomAlbumsNavItem({ onNavigate }: PropsOf<"sidebar.pipeline">) {
  return (
    <NavItem
      page={{ title: "Lightroom Albums", url: "/lightroom-albums", icon: FolderTreeIcon }}
      onNavigate={onNavigate}
    />
  );
}
