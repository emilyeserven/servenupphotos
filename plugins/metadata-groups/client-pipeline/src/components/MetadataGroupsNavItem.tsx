import { ApertureIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Metadata Groups in the sidebar's Configuration section. */
export function MetadataGroupsNavItem({ onNavigate }: PropsOf<"sidebar.configuration">) {
  return (
    <NavItem
      page={{ title: "Metadata Groups", url: "/metadata-groups", icon: ApertureIcon }}
      onNavigate={onNavigate}
    />
  );
}
