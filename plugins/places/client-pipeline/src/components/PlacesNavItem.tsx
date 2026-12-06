import { LanguagesIcon, MapPinIcon, MapPinnedIcon, SignpostIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Places in the sidebar's Organize section, with Location Names, Bulk Places and Localizations in its submenu. */
export function PlacesNavItem({ onNavigate }: PropsOf<"sidebar.organize">) {
  return (
    <NavItem
      page={{
        title: "Places",
        url: "/places",
        icon: MapPinIcon,
        children: [
          { title: "Location Names", url: "/places/location-names", icon: SignpostIcon },
          { title: "Bulk Places", url: "/places/bulk-places", icon: MapPinnedIcon },
          { title: "Localizations", url: "/places/localizations", icon: LanguagesIcon },
        ],
      }}
      onNavigate={onNavigate}
    />
  );
}
