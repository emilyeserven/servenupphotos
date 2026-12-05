import { SlidersHorizontalIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Camera Overrides in the sidebar's Configuration section. */
export function CameraOverridesNavItem({ onNavigate }: PropsOf<"sidebar.configuration">) {
  return (
    <NavItem
      page={{ title: "Camera Overrides", url: "/camera-overrides", icon: SlidersHorizontalIcon }}
      onNavigate={onNavigate}
    />
  );
}
