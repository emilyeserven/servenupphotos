import { LayersIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Photo Sets in the sidebar's Organize section. */
export function PhotoSetsNavItem({ onNavigate }: PropsOf<"sidebar.organize">) {
  return (
    <NavItem
      page={{ title: "Photo Sets", url: "/photo-sets", icon: LayersIcon }}
      onNavigate={onNavigate}
    />
  );
}
