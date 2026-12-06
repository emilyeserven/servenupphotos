import { ScaleIcon, SparklesIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Compare in the sidebar's Pipeline section, with Autogroup under it. */
export function CompareNavItem({ onNavigate }: PropsOf<"sidebar.pipeline">) {
  return (
    <NavItem
      page={{
        title: "Compare",
        url: "/compare",
        icon: ScaleIcon,
        exact: true,
        children: [
          { title: "Autogroup", url: "/compare/autogroup", icon: SparklesIcon, llm: true },
        ],
      }}
      onNavigate={onNavigate}
    />
  );
}
