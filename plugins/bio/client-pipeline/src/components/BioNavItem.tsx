import { UserRoundIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Bio in the sidebar's Publish section. */
export function BioNavItem({ onNavigate }: PropsOf<"sidebar.publish">) {
  return (
    <NavItem page={{ title: "Bio", url: "/bio", icon: UserRoundIcon }} onNavigate={onNavigate} />
  );
}
