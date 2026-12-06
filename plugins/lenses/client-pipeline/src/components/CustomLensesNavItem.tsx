import { ApertureIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Custom Lenses in the sidebar's Configuration section. */
export function CustomLensesNavItem({ onNavigate }: PropsOf<"sidebar.configuration">) {
  return (
    <NavItem
      page={{ title: "Custom Lenses", url: "/lenses", icon: ApertureIcon }}
      onNavigate={onNavigate}
    />
  );
}
