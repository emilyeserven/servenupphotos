import { RouteIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Trip Lines in the sidebar's Organize section. */
export function TripsNavItem({ onNavigate }: PropsOf<"sidebar.organize">) {
  return (
    <NavItem
      page={{ title: "Trip Lines", url: "/trips", icon: RouteIcon }}
      onNavigate={onNavigate}
    />
  );
}
