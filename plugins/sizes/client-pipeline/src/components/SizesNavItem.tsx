import { ScalingIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Manage Sizes in the sidebar's Configuration section. */
export function SizesNavItem({ onNavigate }: PropsOf<"sidebar.configuration">) {
  return (
    <NavItem
      page={{ title: "Manage Sizes", url: "/sizes", icon: ScalingIcon }}
      onNavigate={onNavigate}
    />
  );
}
