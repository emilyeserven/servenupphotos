import { ChartColumnIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Graph Presets in the sidebar's Publish section: the portfolio Graph page's ready-made graphs. */
export function GraphPresetsNavItem({ onNavigate }: PropsOf<"sidebar.publish">) {
  return (
    <NavItem
      page={{ title: "Graph Presets", url: "/graphs", icon: ChartColumnIcon }}
      onNavigate={onNavigate}
    />
  );
}
