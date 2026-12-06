import { LanguagesIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Localizations in the sidebar's Organize section. */
export function LocalizationsNavItem({ onNavigate }: PropsOf<"sidebar.organize">) {
  return (
    <NavItem
      page={{ title: "Localizations", url: "/localizations", icon: LanguagesIcon }}
      onNavigate={onNavigate}
    />
  );
}
