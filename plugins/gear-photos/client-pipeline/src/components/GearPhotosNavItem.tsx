import { ImageIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Gear Pictures in the sidebar's Configuration section. */
export function GearPhotosNavItem({ onNavigate }: PropsOf<"sidebar.configuration">) {
  return (
    <NavItem
      page={{ title: "Gear Pictures", url: "/gear-photos", icon: ImageIcon }}
      onNavigate={onNavigate}
    />
  );
}
