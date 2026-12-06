import { SparklesIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Site Spotlight in the sidebar's Publish section. */
export function SiteSpotlightNavItem({ onNavigate }: PropsOf<"sidebar.publish">) {
  return (
    <NavItem
      page={{ title: "Site Spotlight", url: "/site-spotlight", icon: SparklesIcon }}
      onNavigate={onNavigate}
    />
  );
}
