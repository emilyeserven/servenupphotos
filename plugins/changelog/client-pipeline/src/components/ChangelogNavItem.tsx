import { HistoryIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Changelog in the sidebar's Configuration section. */
export function ChangelogNavItem({ onNavigate }: PropsOf<"sidebar.configuration">) {
  return (
    <NavItem
      page={{ title: "Changelog", url: "/changelog", icon: HistoryIcon }}
      onNavigate={onNavigate}
    />
  );
}
